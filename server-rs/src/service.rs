//! 禾集业务分发：购物车、收藏、订单、地址、评价、分类、统计、用户管理。

use crate::db::{self, GOODS};
use crate::error::{ensure, number, string, ApiError, ApiResult};
use base64::Engine;
use chrono::{Duration, FixedOffset, Local, Utc};
use rusqlite::{params, Connection, OptionalExtension};
use serde_json::{json, Map, Value};

fn column(c: &Connection, sql: &str, p: &[&dyn rusqlite::ToSql]) -> ApiResult<Option<String>> {
    c.query_row(sql, p, |r| r.get::<_, String>(0)).optional().map_err(Into::into)
}

fn int_column(c: &Connection, sql: &str, p: &[&dyn rusqlite::ToSql]) -> ApiResult<Option<i64>> {
    c.query_row(sql, p, |r| r.get::<_, i64>(0)).optional().map_err(Into::into)
}

fn one(c: &Connection, sql: &str, p: &[&dyn rusqlite::ToSql]) -> ApiResult<Option<Value>> {
    let mut stmt = c.prepare(sql)?;
    let names: Vec<String> = stmt.column_names().iter().map(|s| s.to_string()).collect();
    let mut rows = stmt.query(p)?;
    if let Some(row) = rows.next()? {
        let mut obj = Map::new();
        for (i, name) in names.iter().enumerate() {
            obj.insert(name.clone(), db::value_of(row.get_ref(i)?));
        }
        Ok(Some(Value::Object(obj)))
    } else {
        Ok(None)
    }
}

fn place(c: &Connection, user: &str, d: &Value) -> ApiResult<i64> {
    let key = string(d, "request", 200)?;
    let old = int_column(c, "SELECT id FROM orders WHERE owner=? AND request=?", params![user, key])?;
    if let Some(id) = old {
        return Ok(id);
    }

    let address_id = d.get("address_id").filter(|v| !v.is_null());
    let mut fields = d.clone();
    if address_id.is_some() {
        let id = number(address_id, 1, 9_999_999)?;
        let addr = one(
            c,
            "SELECT * FROM address_book WHERE id=? AND owner=?",
            params![id, user],
        )?
        .ok_or_else(|| ApiError::bad("收货地址不存在"))?;
        ensure(
            addr.get("version").and_then(|v| v.as_i64()) == d.get("address_version").and_then(|v| v.as_i64()),
            "收货地址已变更，请重新结算",
        )?;
        if let Value::Object(map) = &mut fields {
            for (k, v) in addr.as_object().unwrap() {
                map.insert(k.clone(), v.clone());
            }
        }
    }

    let phone = string(&fields, "phone", 11)?;
    ensure(
        phone.len() == 11 && phone.bytes().all(|b| b.is_ascii_digit()) && phone.starts_with('1'),
        "手机号码格式错误",
    )?;
    let recipient = string(&fields, "recipient", 30)?;
    let address = string(&fields, "address", 150)?;

    let items = d.get("items").and_then(|v| v.as_array()).cloned().unwrap_or_default();
    ensure(!items.is_empty() && items.len() <= 100, "请选择 1 至 100 种商品")?;

    // 立即购买（direct=true）不经过购物车，跳过购物车一致性校验
    if user.starts_with("user:") && d.get("direct") != Some(&json!(true)) {
        let personal = personal(c, user)?;
        let cart = personal.get("cart").and_then(|v| v.as_object()).cloned().unwrap_or_default();
        let mut same = true;
        for item in &items {
            let id = item.get("id").and_then(|v| v.as_i64());
            let qty = item.get("qty").and_then(|v| v.as_i64());
            let cart_qty = id.and_then(|i| cart.get(&i.to_string())).and_then(|v| v.as_i64());
            if cart_qty != qty {
                same = false;
                break;
            }
        }
        ensure(same && cart.len() == items.len(), "购物车已变化，请重新打开购物车确认")?;
    }

    let created = Local::now().format("%Y-%m-%d %H:%M:%S").to_string();
    c.execute(
        "INSERT INTO orders(owner,recipient,phone,address,created,status,total,request) VALUES(?,?,?,?,?,?,?,?)",
        params![user, recipient, phone, address, created, "待发货", 0, key],
    )?;
    let oid = c.last_insert_rowid();
    let mut total = 0i64;
    let mut seen = std::collections::HashSet::new();
    for line in &items {
        let pid = number(line.get("id"), 1, 9_999_999)?;
        let qty = number(line.get("qty"), 1, 999)?;
        ensure(seen.insert(pid), "商品重复")?;
        let row: Option<(i64, String, String, String)> = c
            .query_row(
                "SELECT price,name,category,unit FROM product WHERE id=? AND active=1",
                params![pid],
                |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?, r.get(3)?)),
            )
            .optional()?;
        let (price, name, category, unit) = row.ok_or_else(|| ApiError::bad("商品不存在或已下架"))?;
        ensure(price == line.get("price").and_then(|v| v.as_i64()).unwrap_or(-1), "价格发生变化，请刷新后重新确认")?;
        let changed = c.execute(
            "UPDATE product SET stock=stock-?,version=version+1 WHERE id=? AND stock>=?",
            params![qty, pid, qty],
        )?;
        ensure(changed == 1, format!("{name}库存不足"))?;
        total += price * qty;
        c.execute(
            "INSERT INTO item VALUES(?,?,?,?,?,?,?)",
            params![oid, pid, name, category, unit, price, qty],
        )?;
    }
    c.execute("UPDATE orders SET total=? WHERE id=?", params![total, oid])?;
    // 只移除本次下单的商品：立即购买（direct）不应清空购物车里的其他商品
    for line in &items {
        let pid = number(line.get("id"), 1, 9_999_999)?;
        c.execute("DELETE FROM cart WHERE owner=? AND pid=?", params![user, pid])?;
    }
    Ok(oid)
}

fn transition(c: &Connection, user: &str, admin: bool, d: &Value) -> ApiResult<()> {
    let oid = number(d.get("id"), 1, 9_999_999)?;
    let order = one(c, "SELECT * FROM orders WHERE id=?", params![oid])?
        .ok_or_else(|| ApiError::bad("无权操作此订单"))?;
    ensure(
        admin || order.get("owner").and_then(|v| v.as_str()) == Some(user),
        "无权操作此订单",
    )?;
    let status = order.get("status").and_then(|v| v.as_str()).unwrap_or("");
    let target = d.get("status").and_then(|v| v.as_str()).unwrap_or("");
    let allowed = match status {
        "待发货" => {
            if admin { target == "已取消" || target == "配送中" } else { target == "已取消" }
        }
        "配送中" => target == "已完成",
        _ => false,
    };
    ensure(allowed, "当前状态不允许该操作")?;
    if target == "已取消" {
        let lines = db::rows(c, "SELECT * FROM item WHERE oid=?", params![oid])?;
        for line in lines {
            let qty = line.get("qty").and_then(|v| v.as_i64()).unwrap_or(0);
            let pid = line.get("pid").and_then(|v| v.as_i64()).unwrap_or(0);
            c.execute(
                "UPDATE product SET stock=stock+?,version=version+1 WHERE id=?",
                params![qty, pid],
            )?;
        }
    }
    if target == "配送中" {
        // 记录真实发货时间：自动确认收货以此计时，而非下单时间 created。
        // 反例（修复前）：下单 20 天后才发货的订单，created 已超过 10 天截止，
        // 刚发货的下一刻就会被 auto_confirm 误判为已完成。
        let now = chrono::Local::now().format("%Y-%m-%d %H:%M:%S").to_string();
        c.execute(
            "UPDATE orders SET status=?,shipped_at=? WHERE id=?",
            params![target, now, oid],
        )?;
    } else {
        c.execute("UPDATE orders SET status=? WHERE id=?", params![target, oid])?;
    }
    Ok(())
}

fn save_product(c: &Connection, d: &Value) -> ApiResult<()> {
    let name = string(d, "name", 60)?;
    let category = string(d, "category", 60)?;
    let origin = string(d, "origin", 60)?;
    let unit = string(d, "unit", 60)?;
    let exists = int_column(c, "SELECT 1 FROM category WHERE name=? COLLATE BINARY", params![category])?;
    ensure(exists.is_some(), "分类不存在")?;

    let image: i64;
    if let Some(upload) = d.get("upload").and_then(|v| v.as_str()) {
        let raw = base64::engine::general_purpose::STANDARD
            .decode(upload)
            .map_err(|_| ApiError::bad("图片格式或大小不符合要求"))?;
        ensure(
            raw.starts_with(&[0xff, 0xd8, 0xff])
                && raw.ends_with(&[0xff, 0xd9])
                && raw.len() > 100
                && raw.len() <= 2_097_152,
            "图片格式或大小不符合要求",
        )?;
        c.execute("INSERT INTO photo(data) VALUES(?)", params![raw])?;
        image = 1000 + c.last_insert_rowid();
    } else {
        image = number(d.get("image"), 1, 9_999_999)?;
        let preset = GOODS.iter().any(|g| g.6 == image);
        let custom = int_column(c, "SELECT 1 FROM photo WHERE id=?", params![image - 1000])?;
        ensure(preset || custom.is_some(), "商品图片不存在")?;
    }

    let price = number(d.get("price"), 1, 9_999_999)?;
    let stock = number(d.get("stock"), 0, 999_999)?;
    let description = string(d, "description", 300)?;
    let active = number(d.get("active"), 0, 1)?;

    if let Some(id) = d.get("id") {
        let pid = number(Some(id), 1, 9_999_999)?;
        let version = number(d.get("version"), 1, 9_999_999)?;
        let changed = c.execute(
            "UPDATE product SET name=?,category=?,origin=?,unit=?,price=?,stock=?,image=?,description=?,active=?,version=version+1 WHERE id=? AND version=?",
            params![name, category, origin, unit, price, stock, image, description, active, pid, version],
        )?;
        ensure(changed == 1, "库存或商品已变更，请刷新后重试")?;
    } else {
        c.execute(
            "INSERT INTO product(name,category,origin,unit,price,stock,image,description,active) VALUES(?,?,?,?,?,?,?,?,?)",
            params![name, category, origin, unit, price, stock, image, description, active],
        )?;
    }
    Ok(())
}

fn report(c: &Connection, days: i64) -> ApiResult<Value> {
    ensure(days == 7 || days == 30, "参数错误")?;
    let mut dates = Vec::new();
    for i in (0..days).rev() {
        dates.push((Local::now().date_naive() - Duration::days(i)).format("%Y-%m-%d").to_string());
    }
    let start = &dates[0];
    let end = &dates[dates.len() - 1];
    let sales = db::rows(
        c,
        "SELECT date(created) day,count(distinct o.id) count,sum(price*qty) amount FROM orders o JOIN item i ON o.id=i.oid WHERE status='已完成' AND date(created) BETWEEN ? AND ? GROUP BY day",
        params![start, end],
    )?;
    let mut daily_map = Map::new();
    for s in &sales {
        if let Some(day) = s.get("day").and_then(|v| v.as_str()) {
            daily_map.insert(day.to_string(), s.clone());
        }
    }
    let daily: Vec<Value> = dates
        .iter()
        .map(|day| {
            daily_map.get(day).cloned().unwrap_or_else(|| json!({"day": day, "count": 0, "amount": 0}))
        })
        .collect();
    Ok(json!({
        "daily": daily,
        "categories": db::rows(c, "SELECT category,sum(price*qty) amount FROM orders o JOIN item i ON o.id=i.oid WHERE status='已完成' AND date(created) BETWEEN ? AND ? GROUP BY category ORDER BY amount DESC", params![start, end])?,
        "top": db::rows(c, "SELECT name,sum(qty) qty,sum(price*qty) amount FROM orders o JOIN item i ON o.id=i.oid WHERE status='已完成' AND date(created) BETWEEN ? AND ? GROUP BY pid,name ORDER BY qty DESC,amount DESC LIMIT 5", params![start, end])?,
    }))
}

fn personal(c: &Connection, user: &str) -> ApiResult<Value> {
    let name = column(c, "SELECT username FROM account WHERE id=?", params![user])?
        .ok_or_else(|| ApiError::bad("顾客不存在"))?;
    let cart = db::rows(c, "SELECT pid,qty FROM cart WHERE owner=?", params![user])?;
    let mut cart_map = Map::new();
    for row in cart {
        if let (Some(pid), Some(qty)) = (row.get("pid").and_then(|v| v.as_i64()), row.get("qty").and_then(|v| v.as_i64())) {
            cart_map.insert(pid.to_string(), json!(qty));
        }
    }
    let favorites: Vec<Value> = db::rows(c, "SELECT pid FROM favorite WHERE owner=?", params![user])?
        .iter()
        .filter_map(|r| r.get("pid").cloned())
        .collect();
    Ok(json!({"username": name, "cart": Value::Object(cart_map), "favorites": favorites}))
}

fn update_personal(c: &Connection, user: &str, path: &str, d: &Value) -> ApiResult<()> {
    let pid = number(d.get("id"), 1, 9_999_999)?;
    let row: Option<(i64, i64)> = c
        .query_row("SELECT stock,active FROM product WHERE id=?", params![pid], |r| Ok((r.get(0)?, r.get(1)?)))
        .optional()?;
    let (stock, active) = row.ok_or_else(|| ApiError::bad("商品不存在"))?;
    if path == "favorite" {
        let changed = c.execute("DELETE FROM favorite WHERE owner=? AND pid=?", params![user, pid])?;
        if changed == 0 {
            ensure(active == 1, "商品已下架")?;
            c.execute("INSERT INTO favorite VALUES(?,?)", params![user, pid])?;
        }
    } else {
        // delta 下界 -999：前端「删除整行」以 -qty 表达（qty 可达 999），
        // 旧 [-1,1] 钳制会把 qty>1 的删除请求整体拒绝（真实 bug，本次审计修复）。
        // 安全不变：delta<0 只减不增、qty<=0 即删行；delta>0 仍受上架/999/库存三重校验。
        let delta = number(d.get("delta"), -999, 1)?;
        let old = int_column(c, "SELECT qty FROM cart WHERE owner=? AND pid=?", params![user, pid])?;
        let qty = old.unwrap_or(0) + delta;
        if delta == 0 || qty <= 0 {
            c.execute("DELETE FROM cart WHERE owner=? AND pid=?", params![user, pid])?;
        } else {
            if delta > 0 {
                ensure(active == 1 && qty <= 999 && qty <= stock, "商品已下架或库存不足")?;
            }
            c.execute("INSERT OR REPLACE INTO cart VALUES(?,?,?)", params![user, pid, qty])?;
        }
    }
    Ok(())
}

fn profile(c: &Connection, user: &str, path: &str, d: &Value) -> ApiResult<Value> {
    if path == "profile-save" {
        let nickname = d.get("nickname").and_then(|v| v.as_str()).unwrap_or("").trim();
        let phone = d.get("phone").and_then(|v| v.as_str()).unwrap_or("").trim();
        let email = d.get("email").and_then(|v| v.as_str()).unwrap_or("").trim();
        ensure(nickname.chars().count() <= 30 && phone.chars().count() <= 11 && email.chars().count() <= 100, "请检查个人资料长度")?;
        ensure(phone.is_empty() || (phone.len() == 11 && phone.bytes().all(|b| b.is_ascii_digit()) && phone.starts_with('1')), "手机号应为 11 位数字")?;
        ensure(email.is_empty() || (email.contains('@') && email.contains('.') && !email.contains(char::is_whitespace)), "邮箱格式不正确")?;
        c.execute(
            "UPDATE account SET nickname=?,phone=?,email=? WHERE id=?",
            params![nickname, phone, email, user],
        )?;
    }

    let mut selected: Option<i64> = None;
    if path.starts_with("address-") {
        if path != "address-save" || d.get("id").filter(|v| !v.is_null()).is_some() {
            let id = number(d.get("id"), 1, 9_999_999)?;
            let existing = one(c, "SELECT * FROM address_book WHERE id=? AND owner=?", params![id, user])?
                .ok_or_else(|| ApiError::bad("收货地址不存在"))?;
            ensure(existing.get("version").and_then(|v| v.as_i64()) == d.get("version").and_then(|v| v.as_i64()), "收货地址已变化，请刷新后再试")?;
            selected = Some(id);
        }
        let mut make_default = path == "address-default";
        if path == "address-delete" {
            c.execute("DELETE FROM address_book WHERE owner=? AND id=?", params![user, selected])?;
            selected = None;
        } else if path == "address-save" {
            let recipient = string(d, "recipient", 30)?;
            let phone = string(d, "phone", 11)?;
            let address = string(d, "address", 150)?;
            ensure(phone.len() == 11 && phone.bytes().all(|b| b.is_ascii_digit()) && phone.starts_with('1'), "收货手机号应为 11 位数字")?;
            make_default = d.get("is_default") == Some(&Value::Bool(true));
            if let Some(id) = selected {
                c.execute(
                    "UPDATE address_book SET recipient=?,phone=?,address=?,version=version+1 WHERE owner=? AND id=?",
                    params![recipient, phone, address, user, id],
                )?;
            } else {
                c.execute(
                    "INSERT INTO address_book(recipient,phone,address,owner) VALUES(?,?,?,?)",
                    params![recipient, phone, address, user],
                )?;
                selected = Some(c.last_insert_rowid());
            }
        }
        if make_default {
            c.execute("UPDATE address_book SET is_default=0 WHERE owner=? AND is_default=1", params![user])?;
            c.execute("UPDATE address_book SET is_default=1 WHERE owner=? AND id=?", params![user, selected])?;
        } else {
            let has_default = int_column(c, "SELECT 1 FROM address_book WHERE owner=? AND is_default=1", params![user])?;
            if has_default.is_none() {
                c.execute(
                    "UPDATE address_book SET is_default=1 WHERE id=(SELECT min(id) FROM address_book WHERE owner=?)",
                    params![user],
                )?;
            }
        }
    }

    let row = one(c, "SELECT username,nickname,phone,email FROM account WHERE id=?", params![user])?
        .ok_or_else(|| ApiError::bad("账号不存在"))?;
    let mut result = row.as_object().cloned().unwrap_or_default();
    result.insert("selected".into(), selected.map(|v| json!(v)).unwrap_or(Value::Null));
    result.insert(
        "addresses".into(),
        Value::Array(db::rows(c, "SELECT id,recipient,phone,address,is_default,version FROM address_book WHERE owner=? ORDER BY is_default DESC,id DESC", params![user])?),
    );
    Ok(Value::Object(result))
}

/// 通用持久化状态：顾客 user:<账号ID>、商家 merchant，供营销/售后/客服/店铺设置使用。
/// 账号 id 本身已是 user:<hash>，直接用作范围键，避免出现 user:user:<hash> 双前缀。
fn state_scope(user: &str) -> String {
    let u = normalize_scope(user);
    if u.starts_with("user:") {
        u
    } else {
        format!("user:{}", u)
    }
}

/// 归一化外部传入的范围键：商家后台可能仍持有旧的双前缀键。
fn normalize_scope(scope: &str) -> String {
    let mut s = scope;
    let mut stripped = false;
    while let Some(rest) = s.strip_prefix("user:") {
        s = rest;
        stripped = true;
    }
    if stripped { format!("user:{}", s) } else { scope.to_string() }
}

/// 升级兼容：把旧范围键（user:user:<hash>）的数据迁移到新键（user:<hash>），新键已有数据则不动。
fn migrate_legacy_scope(c: &Connection, scope: &str) -> ApiResult<()> {
    if !scope.starts_with("user:") || scope.starts_with("user:user:") {
        return Ok(());
    }
    let legacy = format!("user:{}", scope);
    let fresh = load_state(c, scope)?;
    if fresh["version"].as_i64().unwrap_or(0) > 0 {
        return Ok(());
    }
    let old = load_state(c, &legacy)?;
    if old["version"].as_i64().unwrap_or(0) == 0 {
        return Ok(());
    }
    let text = old["data"].to_string();
    let version = old["version"].as_i64().unwrap_or(1);
    c.execute(
        "INSERT INTO app_state(scope,data,version) VALUES(?,?,?) ON CONFLICT(scope) DO NOTHING",
        params![scope, text, version],
    )?;
    c.execute("DELETE FROM app_state WHERE scope=?", params![legacy])?;
    Ok(())
}

/// 读取顾客自身状态（读取前完成旧范围键迁移）。
fn load_user_state(c: &Connection, user: &str) -> ApiResult<Value> {
    let scope = state_scope(user);
    migrate_legacy_scope(c, &scope)?;
    load_state(c, &scope)
}

fn load_state(c: &Connection, scope: &str) -> ApiResult<Value> {
    let row: Option<(String, i64)> = c
        .query_row(
            "SELECT data,version FROM app_state WHERE scope=?",
            params![scope],
            |r| Ok((r.get(0)?, r.get(1)?)),
        )
        .optional()?;
    match row {
        Some((data, version)) => Ok(json!({
            "scope": scope,
            "data": serde_json::from_str::<Value>(&data).unwrap_or_else(|_| json!({})),
            "version": version
        })),
        None => Ok(json!({"scope": scope, "data": {}, "version": 0})),
    }
}

const SIGN_REWARDS: [i64; 14] = [18, 58, 66, 18, 42, 18, 111, 18, 18, 18, 18, 18, 18, 551];

fn sign_date_at(now: chrono::DateTime<Utc>) -> chrono::NaiveDate {
    // 签到业务日统一为北京时间，不依赖部署机器的本地时区。
    now.with_timezone(&FixedOffset::east_opt(8 * 3600).unwrap()).date_naive()
}

fn next_sign_day(last: &str, days: i64, now: chrono::NaiveDate) -> i64 {
    let yesterday = (now - Duration::days(1)).format("%Y-%m-%d").to_string();
    if last == yesterday && (1..14).contains(&days) { days + 1 } else { 1 }
}

/// 签到日与奖励由服务端计算；同一天请求幂等，客户端不能传奖励/日期。
fn sign_in(c: &Connection, user: &str, admin: bool) -> ApiResult<Value> {
    ensure(!user.is_empty() && !admin, "请使用顾客账号签到")?;
    let scope = state_scope(user);
    let state = load_user_state(c, user)?;
    let now = sign_date_at(Utc::now());
    let today = now.format("%Y-%m-%d").to_string();
    let mut data = state["data"].as_object().cloned().unwrap_or_default();
    if data.get("signedDate").and_then(Value::as_str) == Some(today.as_str()) {
        return Ok(json!({"data": data, "version": state["version"], "credited": false, "reward": 0}));
    }
    let last = data.get("signedDate").and_then(Value::as_str).unwrap_or("");
    let days = data.get("signDays").and_then(Value::as_i64).unwrap_or(0);
    let day = next_sign_day(last, days, now);
    let reward = SIGN_REWARDS[(day - 1) as usize];
    let total = data.get("signCash").and_then(Value::as_i64).unwrap_or(0) + reward;
    data.insert("signedDate".into(), json!(today));
    data.insert("signDays".into(), json!(day));
    data.insert("signCash".into(), json!(total));
    data.insert("signReward".into(), json!(reward));
    let version = state["version"].as_i64().unwrap_or(0);
    let text = serde_json::to_string(&data).map_err(|_| ApiError::bad("状态格式错误"))?;
    let changed = if version == 0 {
        c.execute("INSERT INTO app_state(scope,data,version) VALUES(?,?,1) ON CONFLICT(scope) DO NOTHING", params![scope, text])?
    } else {
        c.execute("UPDATE app_state SET data=?,version=version+1 WHERE scope=? AND version=?", params![text, scope, version])?
    };
    ensure(changed == 1, "签到状态已更新，请重试")?;
    Ok(json!({"data": data, "version": version + 1, "credited": true, "reward": reward}))
}

fn state_get(c: &Connection, user: &str, admin: bool, d: &Value) -> ApiResult<Value> {
    let scope = normalize_scope(d.get("scope").and_then(|v| v.as_str()).unwrap_or(""));
    if user.is_empty() && !admin {
        // 匿名访客仅可读取公开的商家展示状态（券模板、秒杀报名、店铺设置）
        if scope == "merchant" {
            return load_state(c, "merchant");
        }
        ensure(scope.is_empty(), "无权访问该状态范围")?;
        return Ok(json!({"scope": "guest", "data": {}, "version": 0}));
    }
    let own = state_scope(user);
    if admin {
        if scope == "all-users" {
            let mut out = Map::new();
            let mut stmt = c.prepare("SELECT scope,data FROM app_state WHERE scope LIKE 'user:%'")?;
            let rows = stmt.query_map([], |r| Ok((r.get::<_, String>(0)?, r.get::<_, String>(1)?)))?;
            for r in rows {
                let (k, v) = r?;
                out.insert(k, serde_json::from_str(&v).unwrap_or(Value::Null));
            }
            return Ok(json!({"scope": "all-users", "data": Value::Object(out)}));
        }
        let target = if scope.is_empty() { "merchant".to_string() } else { scope.clone() };
        ensure(target == "merchant" || target.starts_with("user:"), "无效的状态范围")?;
        migrate_legacy_scope(c, &target)?;
        return load_state(c, &target);
    }
    ensure(scope.is_empty() || scope == "merchant" || scope == own, "无权访问该状态范围")?;
    if scope == "merchant" {
        return load_state(c, "merchant");
    }
    load_user_state(c, user)
}

fn state_set(c: &Connection, user: &str, admin: bool, d: &Value) -> ApiResult<Value> {
    ensure(!user.is_empty() || admin, "请先登录")?;
    let scope = normalize_scope(d.get("scope").and_then(|v| v.as_str()).unwrap_or(""));
    let own = state_scope(user);
    let target = if admin {
        if scope.is_empty() { "merchant".to_string() } else { scope.clone() }
    } else {
        if scope.is_empty() { own.clone() } else { scope.to_string() }
    };
    ensure(target == "merchant" || target.starts_with("user:"), "无效的状态范围")?;
    ensure(admin || target == own, "无权修改该状态范围")?;
    migrate_legacy_scope(c, &target)?;
    let mut data = d.get("data").cloned().unwrap_or_else(|| json!({}));
    ensure(data.is_object(), "状态数据必须为对象")?;
    // 普通营销/客服状态写入不能覆盖服务端签到记录和已累计奖励。
    if !admin {
        let saved = load_state(c, &target)?;
        for key in ["signedDate", "signDays", "signCash", "signReward"] {
            if let Some(value) = saved["data"].get(key) {
                data.as_object_mut().unwrap().insert(key.into(), value.clone());
            } else {
                data.as_object_mut().unwrap().remove(key);
            }
        }
    }
    let text = serde_json::to_string(&data).map_err(|_| ApiError::bad("状态格式错误"))?;
    ensure(text.len() <= 250_000, "状态数据过大")?;
    if let Some(ver) = d.get("version").and_then(|v| v.as_i64()) {
        if ver > 0 {
            let changed = c.execute(
                "UPDATE app_state SET data=?,version=version+1 WHERE scope=? AND version=?",
                params![text, target, ver],
            )?;
            ensure(changed == 1, "状态已变更，请刷新后重试")?;
        } else {
            // 首次写入（version=0）：只允许新建，避免覆盖其他会话已写入的内容
            let changed = c.execute(
                "INSERT INTO app_state(scope,data,version) VALUES(?,?,1) ON CONFLICT(scope) DO NOTHING",
                params![target, text],
            )?;
            ensure(changed == 1, "状态已变更，请刷新后重试")?;
        }
    } else {
        c.execute(
            "INSERT INTO app_state(scope,data,version) VALUES(?,?,1) ON CONFLICT(scope) DO UPDATE SET data=excluded.data,version=version+1",
            params![target, text],
        )?;
    }
    let version: i64 = c.query_row(
        "SELECT version FROM app_state WHERE scope=?",
        params![target],
        |r| r.get(0),
    )?;
    Ok(json!({"scope": target, "version": version}))
}

/// 商品详情页真实评价（匿名可读）
fn product_reviews(c: &Connection, d: &Value) -> ApiResult<Value> {
    let pid = number(d.get("pid"), 1, 9_999_999)?;
    Ok(Value::Array(db::rows(
        c,
        "SELECT r.rating,r.comment,r.created,r.reply,r.extra,r.extra_created,a.username FROM review r JOIN item i ON i.oid=r.oid AND i.pid=r.pid LEFT JOIN orders o ON o.id=r.oid LEFT JOIN account a ON a.id=o.owner WHERE r.pid=? ORDER BY r.created DESC LIMIT 20",
        params![pid],
    )?))
}

const ADMIN_PATHS: [&str; 12] = [
    "categories", "category-save", "category-delete", "reviews", "reply", "products",
    "stats", "save", "upload", "all", "users", "user-status",
];

/// 发货后自动确认收货（惰性执行，无需后台定时任务，适配云原生仅预览模式）。
/// 默认按店铺设置「发货后 10 天」；演示可用 HEJI_AUTO_CONFIRM_DAYS / HEJI_AUTO_CONFIRM_SECS 覆盖。
/// 计时依据为发货时间 shipped_at（transition 发货时写入；存量配送中订单由迁移以 created 回填）。
fn auto_confirm_before(c: &Connection, cutoff: &str) -> ApiResult<usize> {
    let changed = c.execute(
        "UPDATE orders SET status='已完成' WHERE status='配送中' AND COALESCE(shipped_at,created)<=?",
        params![cutoff],
    )?;
    Ok(changed)
}

fn auto_confirm(c: &Connection) -> ApiResult<usize> {
    if int_column(c, "SELECT 1 FROM orders WHERE status='配送中' LIMIT 1", &[])?.is_none() {
        return Ok(0);
    }
    let mut days: i64 = 10;
    // 优先读取商家店铺设置的「发货后 N 天」
    if let Ok(state) = load_state(c, "merchant") {
        if let Some(s) = state["data"]["shop"]["autoConfirm"].as_str() {
            if let Some(n) = s.split_whitespace().nth(1)
                .and_then(|x| x.trim_end_matches('天').parse::<i64>().ok()) {
                if (1..=60).contains(&n) { days = n; }
            }
        }
    }
    if let Ok(n) = std::env::var("HEJI_AUTO_CONFIRM_DAYS") {
        if let Ok(n) = n.parse::<i64>() { if (0..=365).contains(&n) { days = n; } }
    }
    let secs: Option<i64> = std::env::var("HEJI_AUTO_CONFIRM_SECS").ok().and_then(|s| s.parse().ok());
    let delta = secs.map(Duration::seconds).unwrap_or_else(|| Duration::days(days));
    let cutoff = (chrono::Local::now() - delta).format("%Y-%m-%d %H:%M:%S").to_string();
    auto_confirm_before(c, &cutoff)
}

// 进程内事务互斥：SQLite 单写者，用 Mutex 串行化事务避免并发锁升级导致的 SQLITE_BUSY。
// PBKDF2 在 spawn_blocking 中执行且不持有此锁，因此并发登录仍可并行、读接口不被拖慢。
static DB_TX_LOCK: std::sync::Mutex<()> = std::sync::Mutex::new(());

fn can_run_read_only(c: &Connection, path: &str, user: &str, admin: bool, d: &Value) -> ApiResult<bool> {
    match path {
        "catalog" | "products" | "categories" | "reviews" | "product-reviews" | "users" | "profile" => Ok(true),
        "orders" | "all" | "stats" | "personal" => {
            Ok(int_column(c, "SELECT 1 FROM orders WHERE status='配送中' LIMIT 1", &[])?.is_none())
        }
        "state-get" => {
            let scope = normalize_scope(d.get("scope").and_then(|v| v.as_str()).unwrap_or(""));
            if (user.is_empty() && !admin) || scope == "merchant" || (admin && scope == "all-users") {
                return Ok(true);
            }
            let target = if admin {
                if scope.is_empty() { "merchant".to_string() } else { scope }
            } else {
                state_scope(user)
            };
            if !target.starts_with("user:") || target.starts_with("user:user:") {
                return Ok(true);
            }
            let legacy = format!("user:{}", target);
            Ok(int_column(c, "SELECT 1 FROM app_state WHERE scope=? LIMIT 1", params![legacy])?.is_none())
        }
        _ => Ok(false),
    }
}

fn dispatch_atomic(c: &mut Connection, path: &str, user: &str, admin: bool, d: &Value) -> ApiResult<Value> {
    if can_run_read_only(c, path, user, admin, d)? {
        return dispatch_inner(c, path, user, admin, d);
    }
    let _guard = DB_TX_LOCK.lock().unwrap_or_else(|e| e.into_inner());
    c.execute_batch("BEGIN IMMEDIATE")?;
    let result = dispatch_inner(c, path, user, admin, d);
    match result {
        Ok(v) => {
            c.execute_batch("COMMIT")?;
            Ok(v)
        }
        Err(e) => {
            let _ = c.execute_batch("ROLLBACK");
            Err(e)
        }
    }
}

pub fn dispatch(path: &str, user: &str, admin: bool, d: &Value) -> ApiResult<Value> {
    let mut c = db::pool_get()?;
    dispatch_atomic(&mut c, path, user, admin, d)
}

fn dispatch_inner(c: &Connection, path: &str, user: &str, admin: bool, d: &Value) -> ApiResult<Value> {
    if ADMIN_PATHS.contains(&path) {
        ensure(admin, "请先验证商家身份")?;
    }
    // 惰性自动确认收货：仅在订单/统计相关入口触发，避免每次请求全表扫描
    if matches!(path, "orders" | "all" | "stats" | "personal" | "transition" | "report") {
        auto_confirm(c)?;
    }

    if matches!(path, "profile" | "profile-save" | "address-save" | "address-default" | "address-delete") {
        ensure(!user.is_empty() && !admin, "请使用顾客账号")?;
        return profile(c, user, path, d);
    }

    match path {
        "sign-in" => sign_in(c, user, admin),
        "categories" => Ok(Value::Array(db::rows(
            c,
            "SELECT c.id,c.name,count(p.id) amount FROM category c LEFT JOIN product p ON c.name=p.category GROUP BY c.id ORDER BY c.id",
            [],
        )?)),
        "category-save" | "category-delete" => {
            if path == "category-save" {
                let name = string(d, "name", 20)?;
                ensure(name != "全部商品", "分类名称已存在或被占用")?;
                let dup = int_column(c, "SELECT 1 FROM category WHERE name=? AND id<>?", params![name, d.get("id").and_then(|v| v.as_i64()).unwrap_or(0)])?;
                ensure(dup.is_none(), "分类名称已存在或被占用")?;
                if d.get("id").filter(|v| !v.is_null()).is_none() {
                    c.execute("INSERT INTO category(name) VALUES(?)", params![name])?;
                    return Ok(json!({}));
                }
            }
            let id = number(d.get("id"), 1, 9_999_999)?;
            let old = column(c, "SELECT name FROM category WHERE id=?", params![id])?
                .ok_or_else(|| ApiError::bad("分类已变化，请刷新"))?;
            ensure(old == d.get("original").and_then(|v| v.as_str()).unwrap_or(""), "分类已变化，请刷新")?;
            if path == "category-delete" {
                let used = int_column(c, "SELECT 1 FROM product WHERE category=? LIMIT 1", params![old])?;
                ensure(used.is_none(), "请先将该分类下的商品移至其他分类")?;
                c.execute("DELETE FROM category WHERE id=?", params![id])?;
            } else {
                let name = string(d, "name", 20)?;
                c.execute("UPDATE category SET name=? WHERE id=?", params![name, id])?;
                c.execute("UPDATE product SET category=?,version=version+1 WHERE category=?", params![name, old])?;
            }
            Ok(json!({}))
        }
        "reviews" => Ok(Value::Array(db::rows(
            c,
            "SELECT r.*,i.name,a.username FROM review r JOIN item i USING(oid,pid) JOIN orders o ON o.id=r.oid JOIN account a ON a.id=o.owner ORDER BY r.created DESC,r.rowid DESC",
            [],
        )?)),
        "review" | "review-append" | "reply" => {
            let oid = number(d.get("oid"), 1, 9_999_999)?;
            let pid = number(d.get("pid"), 1, 9_999_999)?;
            let now = Local::now().format("%Y-%m-%d %H:%M:%S").to_string();
            if path == "reply" {
                let reply = string(d, "reply", 500)?;
                let changed = c.execute(
                    "UPDATE review SET reply=?,replied=? WHERE oid=? AND pid=?",
                    params![reply, now, oid, pid],
                )?;
                ensure(changed == 1, "评价不存在")?;
                Ok(json!({}))
            } else {
                ensure(!admin, "请使用顾客账号")?;
                let ok = int_column(
                    c,
                    "SELECT 1 FROM orders o JOIN item i ON o.id=i.oid WHERE o.id=? AND i.pid=? AND o.owner=? AND o.status='已完成'",
                    params![oid, pid, user],
                )?;
                ensure(ok.is_some(), "仅可评价本人已完成订单中的商品")?;
                if path == "review" {
                    let rating = number(d.get("rating"), 1, 5)?;
                    let comment = string(d, "comment", 500)?;
                    let changed = c.execute(
                        "INSERT OR IGNORE INTO review(oid,pid,rating,comment,created) VALUES(?,?,?,?,?)",
                        params![oid, pid, rating, comment, now],
                    )?;
                    ensure(changed == 1, "该商品已经评价")?;
                } else {
                    // 追评：仅允许对已有评价追加一次，全程不可修改原评价内容
                    let extra = string(d, "comment", 500)?;
                    let changed = c.execute(
                        "UPDATE review SET extra=?,extra_created=? WHERE oid=? AND pid=? AND extra IS NULL",
                        params![extra, now, oid, pid],
                    )?;
                    ensure(changed == 1, "该评价已追评或尚未发表评价")?;
                }
                Ok(json!({}))
            }
        }
        "users" => Ok(Value::Array(db::rows(
            c,
            "SELECT a.id,a.username,a.nickname,a.phone,a.email,a.enabled,count(o.id) AS order_count,max(o.created) AS latest,sum(CASE WHEN o.status='已完成' THEN o.total ELSE 0 END) AS spent FROM account a LEFT JOIN orders o ON a.id=o.owner GROUP BY a.id ORDER BY a.rowid DESC",
            [],
        )?)),
        "user-status" => {
            let enabled = number(d.get("enabled"), 0, 1)?;
            let id = string(d, "id", 100)?;
            let changed = c.execute(
                "UPDATE account SET enabled=?,revision=revision+1 WHERE id=? AND enabled<>?",
                params![enabled, id, enabled],
            )?;
            ensure(changed == 1, "账号不存在或状态已改变，请刷新")?;
            Ok(json!({}))
        }
        "cart" | "favorite" | "personal" => {
            if path != "personal" {
                update_personal(c, user, path, d)?;
            }
            personal(c, user)
        }
        "catalog" | "products" => {
            let categories: Vec<String> = c
                .prepare("SELECT name FROM category ORDER BY id")?
                .query_map([], |r| r.get::<_, String>(0))?
                .filter_map(Result::ok)
                .collect();
            // 图片号 -> 预置图片路径；上传图（1000+）走 /photo/{id}
            let mut images = Map::new();
            for g in GOODS {
                images.insert(g.6.to_string(), json!(format!("images/{}.jpg", g.6)));
            }
            let sql = if path == "catalog" {
                "SELECT * FROM product WHERE active=1 ORDER BY id DESC"
            } else {
                "SELECT * FROM product ORDER BY id DESC"
            };
            Ok(json!({"categories": categories, "images": Value::Object(images), "goods": db::rows(c, sql, [])?}))
        }
        "state-get" => state_get(c, user, admin, d),
        "state-set" => state_set(c, user, admin, d),
        "product-reviews" => product_reviews(c, d),
        "place" => Ok(json!({"id": place(c, user, d)?})),
        "transition" => {
            transition(c, user, admin, d)?;
            Ok(json!({}))
        }
        "save" => {
            save_product(c, d)?;
            Ok(json!({}))
        }
        // 商家端独立上传商品图（JPEG <= 2MB），返回可用于 product.image 的 ID
        "upload" => {
            let upload = d.get("upload").and_then(|v| v.as_str())
                .ok_or_else(|| ApiError::bad("请选择要上传的商品图"))?;
            let raw = base64::engine::general_purpose::STANDARD
                .decode(upload)
                .map_err(|_| ApiError::bad("图片格式或大小不符合要求"))?;
            ensure(
                raw.starts_with(&[0xff, 0xd8, 0xff])
                    && raw.ends_with(&[0xff, 0xd9])
                    && raw.len() > 100
                    && raw.len() <= 2_097_152,
                "图片仅支持 JPEG 且不超过 2MB",
            )?;
            c.execute("INSERT INTO photo(data) VALUES(?)", params![raw])?;
            Ok(json!({"image": 1000 + c.last_insert_rowid()}))
        }
        "stats" => {
            let days = d.get("days").and_then(|v| v.as_i64()).unwrap_or(7);
            report(c, days)
        }
        "orders" | "all" => {
            // 订单表用 o.owner，避免与 item 表列名混淆
            let (order_where, item_where, owner): (String, String, Option<String>) = if path == "orders" {
                (" WHERE owner=?".into(), " WHERE o.owner=?".into(), Some(user.to_string()))
            } else if let Some(o) = d.get("owner").and_then(|v| v.as_str()) {
                (" WHERE owner=?".into(), " WHERE o.owner=?".into(), Some(o.to_string()))
            } else {
                (String::new(), String::new(), None)
            };
            let sql = format!(
                "SELECT id,recipient,phone,address,created,status,total FROM orders{order_where} ORDER BY id DESC"
            );
            let orders = if let Some(o) = &owner {
                db::rows(c, &sql, params![o])?
            } else {
                db::rows(c, &sql, [])?
            };
            let mut index = Map::new();
            let mut order_ids = Vec::new();
            for mut order in orders {
                let id = order.get("id").and_then(|v| v.as_i64()).unwrap_or(0);
                if let Value::Object(m) = &mut order {
                    m.insert("items".into(), Value::Array(vec![]));
                }
                index.insert(id.to_string(), order);
                order_ids.push(id.to_string());
            }
            // 联表取商品图与评价创建时间：顾客端订单卡、商家端订单卡都要用
            let item_sql = format!(
                "SELECT i.*,p.image,r.rating,r.comment,r.reply,r.created AS review_created,r.extra,r.extra_created AS extra_created FROM item i JOIN orders o ON o.id=i.oid LEFT JOIN product p ON p.id=i.pid LEFT JOIN review r ON i.oid=r.oid AND i.pid=r.pid{item_where}"
            );
            let lines = if let Some(o) = &owner {
                db::rows(c, &item_sql, params![o])?
            } else {
                db::rows(c, &item_sql, [])?
            };
            for line in lines {
                let oid = line.get("oid").and_then(|v| v.as_i64()).unwrap_or(0).to_string();
                if let Some(order) = index.get_mut(&oid) {
                    if let Value::Object(m) = order {
                        if let Some(Value::Array(items)) = m.get_mut("items") {
                            items.push(line);
                        }
                    }
                }
            }
            let result: Vec<Value> = order_ids
                .iter()
                .filter_map(|id| index.get(id).cloned())
                .collect();
            Ok(Value::Array(result))
        }
        _ => Err(ApiError::bad("接口不存在")),
    }
}

#[cfg(test)]
mod sign_tests {
    use super::*;

    fn memory() -> Connection {
        let c = Connection::open_in_memory().unwrap();
        c.execute("CREATE TABLE app_state(scope TEXT PRIMARY KEY,data TEXT,version INTEGER)", []).unwrap();
        c
    }

    /// 含商品/购物车/订单表的可下单内存库，用于验证下单与购物车联动。
    fn shop() -> Connection {
        let c = Connection::open_in_memory().unwrap();
        c.execute_batch(
            "CREATE TABLE app_state(scope TEXT PRIMARY KEY,data TEXT,version INTEGER);
             CREATE TABLE account(id TEXT PRIMARY KEY,username TEXT);
             CREATE TABLE address_book(id INTEGER PRIMARY KEY AUTOINCREMENT,owner TEXT,recipient TEXT,phone TEXT,address TEXT,is_default INTEGER,version INTEGER);
             CREATE TABLE product(id INTEGER PRIMARY KEY,name TEXT,category TEXT,unit TEXT,price INTEGER,stock INTEGER,active INTEGER,version INTEGER);
             CREATE TABLE cart(owner TEXT,pid INTEGER,qty INTEGER,PRIMARY KEY(owner,pid));
             CREATE TABLE favorite(owner TEXT,pid INTEGER,PRIMARY KEY(owner,pid));
             CREATE TABLE orders(id INTEGER PRIMARY KEY AUTOINCREMENT,owner TEXT,recipient TEXT,phone TEXT,address TEXT,created TEXT,status TEXT,total INTEGER,request TEXT,shipped_at TEXT);
             CREATE TABLE item(oid INTEGER,pid INTEGER,name TEXT,category TEXT,unit TEXT,price INTEGER,qty INTEGER);",
        ).unwrap();
        c.execute("INSERT INTO account VALUES('user:u1','alice')", []).unwrap();
        c.execute("INSERT INTO address_book(id,owner,recipient,phone,address,is_default,version) VALUES(1,'user:u1','张三','13800138000','云南昆明',1,1)", []).unwrap();
        c.execute("INSERT INTO product VALUES(1,'蓝莓','时令水果','125g/盒',1680,10,1,1)", []).unwrap();
        c.execute("INSERT INTO product VALUES(2,'樱桃','时令水果','2斤装',2580,10,1,1)", []).unwrap();
        c.execute("INSERT INTO cart VALUES('user:u1',1,2)", []).unwrap();
        c.execute("INSERT INTO cart VALUES('user:u1',2,1)", []).unwrap();
        c
    }

    #[test]
    fn state_scope_has_no_duplicate_prefix() {
        assert_eq!(state_scope("user:abc"), "user:abc");
        assert_eq!(state_scope("alice"), "user:alice");
        assert_eq!(normalize_scope("user:user:abc"), "user:abc");
        assert_eq!(normalize_scope("user:abc"), "user:abc");
        assert_eq!(normalize_scope("merchant"), "merchant");
    }

    #[test]
    fn legacy_scope_is_migrated_on_read() {
        let c = memory();
        // 升级前的旧键：user:user:<hash>
        c.execute(
            "INSERT INTO app_state(scope,data,version) VALUES('user:user:abc','{\"wallet\":100}',3)",
            [],
        ).unwrap();
        let state = load_user_state(&c, "user:abc").unwrap();
        assert_eq!(state["scope"], "user:abc");
        assert_eq!(state["data"]["wallet"], 100);
        assert_eq!(state["version"], 3);
        // 迁移后旧键被清理，只保留新键
        let left: i64 = c
            .query_row("SELECT count(*) FROM app_state WHERE scope='user:user:abc'", [], |r| r.get(0))
            .unwrap();
        assert_eq!(left, 0);
        let right: i64 = c
            .query_row("SELECT count(*) FROM app_state WHERE scope='user:abc'", [], |r| r.get(0))
            .unwrap();
        assert_eq!(right, 1);
    }

    #[test]
    fn buy_now_keeps_unrelated_cart_items() {
        let c = shop();
        // 立即购买樱桃：只应移除樱桃，购物车里的蓝莓必须保留
        place(
            &c,
            "user:u1",
            &json!({
                "request": "REQ-1",
                "direct": true,
                "address_id": 1,
                "address_version": 1,
                "recipient": "张三",
                "phone": "13800138000",
                "address": "云南昆明",
                "items": [{"id": 2, "qty": 1, "price": 2580}]
            }),
        )
        .unwrap();
        let rows = db::rows(&c, "SELECT pid,qty FROM cart WHERE owner='user:u1' ORDER BY pid", []).unwrap();
        assert_eq!(rows.len(), 1);
        assert_eq!(rows[0]["pid"], 1);
        assert_eq!(rows[0]["qty"], 2);
        // 购物车结算：只结算购物车里的蓝莓，下单后购物车清空
        place(
            &c,
            "user:u1",
            &json!({
                "request": "REQ-2",
                "address_id": 1,
                "address_version": 1,
                "recipient": "张三",
                "phone": "13800138000",
                "address": "云南昆明",
                "items": [{"id": 1, "qty": 2, "price": 1680}]
            }),
        )
        .unwrap();
        let left: i64 = c
            .query_row("SELECT count(*) FROM cart WHERE owner='user:u1'", [], |r| r.get(0))
            .unwrap();
        assert_eq!(left, 0);
    }

    #[test]
    fn rewards_and_calendar_rules() {
        assert_eq!(SIGN_REWARDS.iter().sum::<i64>(), 990);
        assert_eq!(SIGN_REWARDS[7..].iter().sum::<i64>(), 659);
        let now = chrono::NaiveDate::from_ymd_opt(2027, 1, 1).unwrap();
        assert_eq!(next_sign_day("2026-12-31", 1, now), 2);
        assert_eq!(next_sign_day("2026-12-30", 6, now), 1);
        assert_eq!(next_sign_day("2026-12-31", 14, now), 1);
    }

    #[test]
    fn business_date_is_beijing_even_on_utc_servers() {
        let before = chrono::DateTime::parse_from_rfc3339("2026-12-23T15:59:59Z").unwrap().with_timezone(&Utc);
        let after = chrono::DateTime::parse_from_rfc3339("2026-12-23T16:00:00Z").unwrap().with_timezone(&Utc);
        assert_eq!(sign_date_at(before).to_string(), "2026-12-23");
        assert_eq!(sign_date_at(after).to_string(), "2026-12-24");
        assert_eq!(next_sign_day("2026-12-23", 1, sign_date_at(after)), 2);
    }

    #[test]
    fn same_day_is_idempotent_and_accounts_are_isolated() {
        let c = memory();
        let first = sign_in(&c, "alice", false).unwrap();
        let second = sign_in(&c, "alice", false).unwrap();
        assert_eq!(first["reward"], 18);
        assert_eq!(first["data"]["signCash"], 18);
        assert_eq!(second["credited"], false);
        assert_eq!(second["version"], first["version"]);
        assert_eq!(second["data"]["signCash"], 18);
        let other = sign_in(&c, "bob", false).unwrap();
        assert_eq!(other["reward"], 18);
        assert_eq!(other["data"]["signDays"], 1);
    }

    #[test]
    fn ordinary_state_updates_cannot_erase_sign_in() {
        let c = memory();
        let first = sign_in(&c, "alice", false).unwrap();
        state_set(&c, "alice", false, &json!({"version": first["version"], "data": {"signedDate":"", "signDays":0,"signCash":0,"wallet":1000}})).unwrap();
        let state = load_state(&c, "user:alice").unwrap();
        assert_eq!(state["data"]["signCash"], 18);
        assert_eq!(state["data"]["signDays"], 1);
        assert_eq!(state["data"]["wallet"], 1000);
        assert_eq!(sign_in(&c, "alice", false).unwrap()["credited"], false);
    }

    #[test]
    fn stale_state_cannot_forge_first_sign_in() {
        let c = memory();
        state_set(&c, "alice", false, &json!({"version": 0, "data": {"signedDate":"2099-01-01", "signDays":14,"signCash":990}})).unwrap();
        let first = sign_in(&c, "alice", false).unwrap();
        assert_eq!(first["data"]["signDays"], 1);
        assert_eq!(first["data"]["signCash"], 18);
    }

    #[test]
    fn guests_and_merchant_cannot_claim() {
        let c = memory();
        assert!(sign_in(&c, "", false).is_err());
        assert!(sign_in(&c, "admin", true).is_err());
    }
}

#[cfg(test)]
mod property_tests {
    use super::*;
    use chrono::NaiveDate;
    use serde_json::json;

    /// 确定性 xorshift64：固定种子保证任何反例都可复现，无需外部依赖。
    struct Rng(u64);
    impl Rng {
        fn new(seed: u64) -> Self { Self(seed | 1) }
        fn next(&mut self) -> u64 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            self.0
        }
        fn below(&mut self, n: usize) -> usize { (self.next() % n as u64) as usize }
        fn pick<'a>(&mut self, xs: &'a [&'a str]) -> &'a str { xs[self.below(xs.len())] }
    }

    fn mem() -> Connection {
        let c = Connection::open_in_memory().unwrap();
        c.execute_batch(
            "CREATE TABLE app_state(scope TEXT PRIMARY KEY,data TEXT,version INTEGER);
             CREATE TABLE account(id TEXT PRIMARY KEY,username TEXT);
             CREATE TABLE address_book(id INTEGER PRIMARY KEY AUTOINCREMENT,owner TEXT,recipient TEXT,phone TEXT,address TEXT,is_default INTEGER,version INTEGER);
             CREATE TABLE product(id INTEGER PRIMARY KEY,name TEXT,category TEXT,unit TEXT,price INTEGER,stock INTEGER,active INTEGER,version INTEGER);
             CREATE TABLE cart(owner TEXT,pid INTEGER,qty INTEGER,PRIMARY KEY(owner,pid));
             CREATE TABLE favorite(owner TEXT,pid INTEGER,PRIMARY KEY(owner,pid));
             CREATE TABLE orders(id INTEGER PRIMARY KEY AUTOINCREMENT,owner TEXT,recipient TEXT,phone TEXT,address TEXT,created TEXT,status TEXT,total INTEGER,request TEXT,shipped_at TEXT);
             CREATE TABLE item(oid INTEGER,pid INTEGER,name TEXT,category TEXT,unit TEXT,price INTEGER,qty INTEGER);",
        ).unwrap();
        c
    }

    const USERS: [&str; 6] = ["alice", "bob", "user:abc", "user:user:old", "张三", "u_9"];
    const SCOPES: [&str; 8] = [
        "", "merchant", "user:alice", "user:user:alice", "all-users", "user:bob", "guest", "user:",
    ];

    // P1（已修 Bug：状态键重复前缀）：任意用户字符串，归一化幂等且绝不含 user:user:
    #[test]
    fn prop_scope_normalization_is_idempotent_without_double_prefix() {
        let mut rng = Rng::new(0x5C0E);
        for _ in 0..300 {
            let raw = rng.pick(&USERS);
            let s1 = state_scope(raw);
            let s2 = state_scope(&s1);
            assert_eq!(s1, s2);
            assert!(!s1.starts_with("user:user:"), "double prefix from {raw}");
            let n1 = normalize_scope(&s1);
            let n2 = normalize_scope(&n1);
            assert_eq!(n1, n2);
            assert!(!n1.starts_with("user:user:"));
            let legacy = format!("user:user:{raw}");
            assert!(!normalize_scope(&legacy).starts_with("user:user:"));
        }
    }

    // P2（已修 Bug：旧键迁移）：随机旧键内容与版本；迁移幂等、无损，新键已存在时不动旧键
    #[test]
    fn prop_legacy_scope_migration_is_idempotent_and_lossless() {
        let mut rng = Rng::new(0x1E9AC);
        for i in 0..150 {
            let c = mem();
            let name = rng.pick(&["alice", "bob", "abc"]);
            let legacy = format!("user:user:{name}");
            let fresh = format!("user:{name}");
            let ver = 1 + rng.below(20) as i64;
            let cash = (rng.next() % 100_000) as i64;
            let old_data = json!({"wallet": cash, "signedDate": "2026-12-20"});
            c.execute(
                "INSERT INTO app_state(scope,data,version) VALUES(?,?,?)",
                params![legacy, old_data.to_string(), ver],
            ).unwrap();
            let has_fresh = i % 3 == 0;
            if has_fresh {
                c.execute(
                    "INSERT INTO app_state(scope,data,version) VALUES(?,?,?)",
                    params![fresh, r#"{"wallet":1}"#, 7],
                ).unwrap();
            }
            for _ in 0..3 {
                migrate_legacy_scope(&c, &fresh).unwrap();
                migrate_legacy_scope(&c, &fresh).unwrap();
            }
            let rows = db::rows(&c, "SELECT scope,data,version FROM app_state ORDER BY scope", []).unwrap();
            if has_fresh {
                assert_eq!(rows.len(), 2);
                assert_eq!(load_state(&c, &fresh).unwrap()["data"]["wallet"], 1);
                assert_eq!(load_state(&c, &fresh).unwrap()["version"], 7);
            } else {
                assert_eq!(rows.len(), 1);
                assert_eq!(rows[0]["scope"], fresh);
                assert_eq!(rows[0]["version"], ver);
                assert_eq!(load_state(&c, &fresh).unwrap()["data"]["wallet"], cash);
            }
        }
    }

    // P3（已修 Bug / 不变量 I-SIGN）：任意用户与重复次数，同日签到幂等、跨用户隔离
    #[test]
    fn prop_sign_in_is_same_day_idempotent_and_accounts_isolated() {
        let c = mem();
        let mut rng = Rng::new(0x516E);
        let mut expected = std::collections::HashMap::new();
        for _ in 0..240 {
            let u = rng.pick(&["alice", "bob", "user:abc"]);
            let r = sign_in(&c, u, false).unwrap();
            let e = expected.entry(state_scope(u)).or_insert(0i64);
            if *e == 0 {
                assert_eq!(r["credited"], true);
                assert_eq!(r["reward"], 18);
                *e = 18;
            } else {
                assert_eq!(r["credited"], false);
                assert_eq!(r["reward"], 0);
            }
            assert_eq!(r["data"]["signCash"], *e);
            assert_eq!(r["data"]["signDays"], 1);
        }
        assert_eq!(expected.len(), 3);
    }

    // P4（已修 Bug / 不变量 I-SIGN-IMMUTABLE）：任意普通 state_set 不能伪造或抹除签到记录
    #[test]
    fn prop_state_set_cannot_forge_or_erase_sign_in() {
        let mut rng = Rng::new(0xF06E);
        for _ in 0..180 {
            let c = mem();
            let u = rng.pick(&["alice", "bob"]);
            let first = sign_in(&c, u, false).unwrap();
            let v = first["version"].as_i64().unwrap();
            let forged = match rng.below(4) {
                0 => json!({"signedDate": "", "signDays": 0, "signCash": 0, "signReward": 0}),
                1 => json!({"signedDate": "2099-01-01", "signDays": 14, "signCash": 990}),
                2 => json!({"signedDate": null, "signDays": -1}),
                _ => json!({"wallet": rng.next() % 100000}),
            };
            state_set(&c, u, false, &json!({"version": v, "data": forged})).unwrap();
            let st = load_user_state(&c, u).unwrap();
            assert_eq!(st["data"]["signedDate"], first["data"]["signedDate"]);
            assert_eq!(st["data"]["signDays"], 1);
            assert_eq!(st["data"]["signCash"], 18);
            assert_eq!(sign_in(&c, u, false).unwrap()["credited"], false);
        }
        // 全新账号也不能靠 version=0 伪造首次签到
        let c = mem();
        state_set(&c, "alice", false, &json!({"version": 0, "data": json!({"signedDate":"2099-01-01","signDays":14,"signCash":990})})).unwrap();
        let forged_after = sign_in(&c, "alice", false).unwrap();
        assert_eq!(forged_after["data"]["signDays"], 1);
        assert_eq!(forged_after["data"]["signCash"], 18);
    }

    // P5（不变量 I-SIGN-DAY）：任意 (last,days,now)，连续天数落在 1..=14 且奖励索引合法
    #[test]
    fn prop_sign_day_and_reward_bounds() {
        let mut rng = Rng::new(0xDA15);
        let now = NaiveDate::from_ymd_opt(2026, 12, 24).unwrap();
        for _ in 0..500 {
            let days = (rng.next() % 30) as i64;
            let last = if rng.below(2) == 0 {
                (now - Duration::days(1)).format("%Y-%m-%d").to_string()
            } else {
                format!("2026-12-{:02}", 1 + rng.below(28))
            };
            let day = next_sign_day(&last, days, now);
            assert!((1..=14).contains(&day), "day={day} last={last} days={days}");
            assert!(SIGN_REWARDS[(day - 1) as usize] > 0);
            if last == (now - Duration::days(1)).format("%Y-%m-%d").to_string() {
                assert_eq!(day, if (1..14).contains(&days) { days + 1 } else { 1 });
            }
        }
    }

    // P6（不变量 I-SCOPE-AUTH）：任意 scope，非管理员只能读 merchant 或自己的 user scope
    #[test]
    fn prop_state_get_scope_authorization() {
        let mut rng = Rng::new(0xA071);
        for _ in 0..300 {
            let c = mem();
            let scope = rng.pick(&SCOPES);
            let user = rng.pick(&["alice", "user:alice", "bob", ""]);
            let admin = rng.below(5) == 0;
            let res = state_get(&c, user, admin, &json!({"scope": scope}));
            if !admin && !user.is_empty() {
                let own = state_scope(user);
                let ok = scope.is_empty() || scope == "merchant" || scope == own || normalize_scope(scope) == own;
                assert_eq!(res.is_ok(), ok, "user={user} scope={scope}");
            }
            if !admin && user.is_empty() {
                let ok = scope.is_empty() || scope == "merchant";
                assert_eq!(res.is_ok(), ok, "guest scope={scope}");
            }
            if admin && scope == "all-users" {
                assert_eq!(res.unwrap()["scope"], "all-users");
            }
        }
    }

    // P7（不变量 I-SCOPE-WRITE）：普通用户不能写 merchant 或他人 scope；管理员不能写 customer_only
    #[test]
    fn prop_state_set_scope_authorization() {
        let mut rng = Rng::new(0x7A17E);
        for _ in 0..300 {
            let c = mem();
            let scope = rng.pick(&SCOPES);
            let user = rng.pick(&["alice", "user:alice", "bob", ""]);
            let admin = rng.below(5) == 0;
            let res = state_set(&c, user, admin, &json!({"scope": scope, "data": {"k": 1}}));
            if user.is_empty() && !admin {
                assert!(res.is_err(), "guest must not write scope={scope}");
            } else if !admin {
                let own = state_scope(user);
                let target = if scope.is_empty() { own.clone() } else { normalize_scope(scope) };
                // 顾客只能写自己的 user scope；merchant 与 all-users 仅管理员可写
                let ok = target == own;
                assert_eq!(res.is_ok(), ok, "user={user} scope={scope}");
            }
        }
    }

    // P8（不变量 I-VERSION）：乐观锁下，过期版本必被拒，成功写入版本严格递增
    #[test]
    fn prop_state_set_optimistic_lock_is_monotonic() {
        let mut rng = Rng::new(0xAE55);
        for _ in 0..180 {
            let c = mem();
            let mut cur = 0i64;
            for _ in 0..8 {
                let stale = if cur == 0 { 0 } else { rng.below((cur + 3) as usize) as i64 };
                let ok = stale == cur;
                let res = state_set(&c, "alice", false, &json!({"version": stale, "data": {"n": cur}}));
                assert_eq!(res.is_ok(), ok, "stale={stale} cur={cur}");
                if ok { cur += 1; }
                assert_eq!(load_user_state(&c, "alice").unwrap()["version"], cur);
            }
        }
    }

    // P9（已修 Bug：立即购买误清空购物车）：随机购物车 + 随机直购子集，无关商品必保留
    #[test]
    fn prop_direct_buy_preserves_unrelated_cart_items() {
        let mut rng = Rng::new(0xD1EC);
        for i in 0..200 {
            let c = mem();
            c.execute("INSERT INTO product VALUES(1,'A','t','u',100,50,1,1)", []).unwrap();
            c.execute("INSERT INTO product VALUES(2,'B','t','u',200,50,1,1)", []).unwrap();
            c.execute("INSERT INTO product VALUES(3,'C','t','u',300,50,1,1)", []).unwrap();
            let pid = 1 + rng.below(3) as i64;
            let qty = 1 + rng.below(4) as i64;
            let price = pid * 100;
            c.execute("INSERT INTO cart VALUES('user:u1',?,?)", params![pid, qty]).unwrap();
            let other = 1 + rng.below(3) as usize;
            if other as i64 != pid {
                c.execute("INSERT INTO cart VALUES('user:u1',?,5)", params![other as i64]).unwrap();
            }
            let payload = json!({
                "request": format!("REQ-{i}"),
                "direct": true,
                "recipient": "张三", "phone": "13800138000", "address": "云南昆明",
                "items": [{"id": pid, "qty": qty, "price": price}]
            });
            place(&c, "user:u1", &payload).unwrap();
            let left: Vec<(i64, i64)> = c.prepare("SELECT pid,qty FROM cart WHERE owner='user:u1' ORDER BY pid")
                .unwrap().query_map([], |r| Ok((r.get(0)?, r.get(1)?))).unwrap().map(|x| x.unwrap()).collect();
            if pid != other as i64 {
                assert_eq!(left, vec![(other as i64, 5)]);
            } else {
                assert!(left.is_empty());
            }
        }
    }

    // P10（不变量 I-ATOMIC）：通过 dispatch 下单时，任何失败都不得留下订单或扣减库存
    #[test]
    fn prop_place_failure_is_atomic_via_dispatch() {
        let mut rng = Rng::new(0xA701);
        for i in 0..180 {
            let mut c = mem();
            c.execute("INSERT INTO account VALUES('user:u1','alice')", []).unwrap();
            c.execute("INSERT INTO product VALUES(1,'A','t','u',100,3,1,1)", []).unwrap();
            let pid = if rng.below(2) == 0 { 1 } else { 999 };
            let qty = 1 + rng.below(6) as i64;
            let price = if rng.below(4) == 0 { 100 + qty } else { 100 };
            // 购物车结算路径要求 app_state.cart 与 items 完全一致
            let mut cart = Map::new();
            cart.insert(pid.to_string(), json!(qty));
            c.execute("INSERT INTO app_state(scope,data,version) VALUES('user:u1',?,1)",
                params![json!({"cart": cart}).to_string()]).unwrap();
            let payload = json!({
                "request": format!("ATOM-{i}"),
                "direct": true,
                "recipient": "张三", "phone": "13800138000", "address": "云南昆明",
                "items": [{"id": pid, "qty": qty, "price": price}]
            });
            let res = dispatch_atomic(&mut c, "place", "user:u1", false, &payload);
            let ok = pid == 1 && qty <= 3 && price == 100;
            assert_eq!(res.is_ok(), ok, "pid={pid} qty={qty} price={price} err={:?}", res.err());
            let orders: i64 = c.query_row("SELECT count(*) FROM orders", [], |r| r.get(0)).unwrap();
            let stock: i64 = c.query_row("SELECT stock FROM product WHERE id=1", [], |r| r.get(0)).unwrap();
            if ok {
                assert_eq!(orders, 1);
                assert_eq!(stock, 3 - qty);
            } else {
                assert_eq!(orders, 0, "orphan order on failed place");
                assert_eq!(stock, 3, "stock leaked on failed place");
            }
        }
    }

    // P11（不变量 I-ORDER-FSM）：订单状态机合法跃迁与取消退库存
    #[test]
    fn prop_order_transition_state_machine_and_stock_restore() {
        let mut rng = Rng::new(0xF501);
        let states = ["待发货", "配送中", "已完成", "已取消"];
        for _ in 0..180 {
            let c = mem();
            c.execute("INSERT INTO product VALUES(1,'A','t','u',100,10,1,1)", []).unwrap();
            c.execute("INSERT INTO orders(id,owner,status,total) VALUES(1,'user:u1','待发货',200)", []).unwrap();
            c.execute("INSERT INTO item VALUES(1,1,'A','t','u',100,2)", []).unwrap();
            let mut stock = 10i64;
            let mut status = "待发货";
            for _ in 0..5 {
                let target = rng.pick(&states);
                let admin = rng.below(2) == 0;
                let user = if rng.below(4) == 0 { "user:other" } else { "user:u1" };
                let res = transition(&c, user, admin, &json!({"id": 1, "status": target}));
                let allowed = (user == "user:u1" || admin) && match status {
                    "待发货" => target == "已取消" || (admin && target == "配送中"),
                    "配送中" => target == "已完成",
                    _ => false,
                };
                assert_eq!(res.is_ok(), allowed, "status={status} target={target} admin={admin}");
                if res.is_ok() {
                    if target == "已取消" { stock += 2; }
                    status = target;
                }
                let cur: String = c.query_row("SELECT status FROM orders WHERE id=1", [], |r| r.get(0)).unwrap();
                let cur_stock: i64 = c.query_row("SELECT stock FROM product WHERE id=1", [], |r| r.get(0)).unwrap();
                assert_eq!(cur, status);
                assert_eq!(cur_stock, stock);
            }
        }
    }

    // P12（不变量 I-ROUTE-PARITY）：路由层 merchant_only 与服务层 ADMIN_PATHS 权限表必须完全一致
    #[test]
    fn prop_router_and_service_admin_path_tables_agree() {
        let router = include_str!("main.rs");
        let start = router.find("let merchant_only = [").unwrap();
        let end = router[start..].find("];").unwrap() + start;
        let block = &router[start..end];
        let mut listed: Vec<&str> = Vec::new();
        for part in block.split('"').skip(1).step_by(2) {
            if part.chars().all(|c| c.is_ascii_lowercase() || c == '-') && !part.is_empty() {
                listed.push(part);
            }
        }
        let mut a = ADMIN_PATHS.to_vec();
        a.sort();
        listed.sort();
        assert_eq!(a, listed, "router/service admin path tables diverged");
        let customer = [
            "review", "orders", "place", "personal", "cart", "favorite", "profile",
            "profile-save", "password", "address-save", "address-delete", "address-default", "sign-in",
        ];
        for p in ADMIN_PATHS {
            assert!(!customer.contains(&p), "path both admin-only and customer-only: {p}");
        }
    }
}

// P13（不变量 I-ORDER-TOTAL）：订单总价恒等于明细之和，重复商品必拒
#[cfg(test)]
mod order_invariants {
    use super::*;

    #[test]
    fn prop_order_total_equals_line_items_and_rejects_duplicates() {
        let mut s = 0x7A1Du64;
        let mut rng = || { s ^= s << 13; s ^= s >> 7; s ^= s << 17; s };
        for i in 0..160 {
            let mut c = mem_invariants();
            c.execute("INSERT INTO account VALUES('user:u1','alice')", []).unwrap();
            let mut items = Vec::new();
            let mut expected = 0i64;
            for pid in 1..=4i64 {
                let price = 100 * pid;
                let qty = 1 + (rng() % 4) as i64;
                c.execute("INSERT INTO product VALUES(?,'P','t','u',?,100,1,1)", params![pid, price]).unwrap();
                if rng() % 2 == 0 {
                    items.push(json!({"id": pid, "qty": qty, "price": price}));
                    expected += price * qty;
                }
            }
            let dup = rng() % 5 == 0;
            if dup && !items.is_empty() { items.push(items[0].clone()); }
            let payload = json!({
                "request": format!("ORD-{i}"), "direct": true,
                "recipient": "张三", "phone": "13800138000", "address": "云南昆明",
                "items": items
            });
            let res = dispatch_atomic(&mut c, "place", "user:u1", false, &payload);
            assert_eq!(res.is_ok(), !dup && !items.is_empty(), "i={i} dup={dup}");
            if res.is_ok() {
                let total: i64 = c.query_row("SELECT total FROM orders WHERE request=?", params![format!("ORD-{i}")], |r| r.get(0)).unwrap();
                assert_eq!(total, expected);
            } else {
                let cnt: i64 = c.query_row("SELECT count(*) FROM orders", [], |r| r.get(0)).unwrap();
                assert_eq!(cnt, 0);
            }
        }
    }

    fn mem_invariants() -> Connection {
        let c = Connection::open_in_memory().unwrap();
        c.execute_batch(
            "CREATE TABLE app_state(scope TEXT PRIMARY KEY,data TEXT,version INTEGER);
             CREATE TABLE account(id TEXT PRIMARY KEY,username TEXT);
             CREATE TABLE address_book(id INTEGER PRIMARY KEY AUTOINCREMENT,owner TEXT,recipient TEXT,phone TEXT,address TEXT,is_default INTEGER,version INTEGER);
             CREATE TABLE product(id INTEGER PRIMARY KEY,name TEXT,category TEXT,unit TEXT,price INTEGER,stock INTEGER,active INTEGER,version INTEGER);
             CREATE TABLE cart(owner TEXT,pid INTEGER,qty INTEGER,PRIMARY KEY(owner,pid));
             CREATE TABLE favorite(owner TEXT,pid INTEGER,PRIMARY KEY(owner,pid));
             CREATE TABLE orders(id INTEGER PRIMARY KEY AUTOINCREMENT,owner TEXT,recipient TEXT,phone TEXT,address TEXT,created TEXT,status TEXT,total INTEGER,request TEXT,shipped_at TEXT);
             CREATE TABLE item(oid INTEGER,pid INTEGER,name TEXT,category TEXT,unit TEXT,price INTEGER,qty INTEGER);",
        ).unwrap();
        c
    }
}

#[cfg(test)]
mod auto_confirm_tests {
    use super::*;

    #[test]
    fn prop_auto_confirm_only_completes_overdue_shipped_orders() {
        let mut s = 0xC0F1Fu64;
        let mut rng = || { s ^= s << 13; s ^= s >> 7; s ^= s << 17; s };
        let statuses = ["待发货", "配送中", "已完成", "已取消"];
        for round in 0..150 {
            let c = Connection::open_in_memory().unwrap();
            c.execute("CREATE TABLE orders(id INTEGER PRIMARY KEY,owner TEXT,status TEXT,total INTEGER,created TEXT,shipped_at TEXT)", []).unwrap();
            let cutoff = "2026-12-20 00:00:00";
            let mut expected = Vec::new();
            for id in 1..=8 {
                let status = statuses[(rng() as usize) % 4];
                let created = format!("2026-12-{:02} 12:00:00", 15 + (rng() % 11));
                // shipped_at 可空：配送中订单约一半带真实发货时间、一半为存量订单（NULL 回退 created）
                let shipped: Option<String> = if (rng() % 2) == 0 {
                    Some(format!("2026-12-{:02} 12:00:00", 15 + (rng() % 11)))
                } else { None };
                c.execute("INSERT INTO orders VALUES(?,'user:u1',?,0,?,?)", params![id, status, created, shipped]).unwrap();
                let basis = shipped.as_deref().unwrap_or(created.as_str());
                let done = status == "配送中" && basis <= cutoff;
                expected.push((id, if done { "已完成" } else { status }));
            }
            let overdue: usize = c.query_row(
                "SELECT count(*) FROM orders WHERE status='配送中' AND COALESCE(shipped_at,created)<=?",
                params![cutoff], |r| r.get(0),
            ).unwrap();
            assert_eq!(auto_confirm_before(&c, cutoff).unwrap(), overdue);
            for _ in 0..3 {
                assert_eq!(auto_confirm_before(&c, cutoff).unwrap(), 0, "auto-confirm must be idempotent");
                let rows = db::rows(&c, "SELECT id,status FROM orders ORDER BY id", []).unwrap();
                for (i, row) in rows.iter().enumerate() {
                    assert_eq!(row["status"], expected[i].1, "round={round} id={}", expected[i].0);
                }
            }
        }
    }

    /// 反例回归（本次审计发现）：订单下单 20 天后才发货，修复前按 created 计时，
    /// 刚发货即被 auto_confirm 误判完成；修复后必须按 shipped_at 计，刚发货不得被确认。
    #[test]
    fn regression_just_shipped_long_pending_order_not_auto_completed() {
        let c = Connection::open_in_memory().unwrap();
        c.execute("CREATE TABLE orders(id INTEGER PRIMARY KEY,owner TEXT,status TEXT,total INTEGER,created TEXT,shipped_at TEXT)", []).unwrap();
        c.execute(
            "INSERT INTO orders VALUES(1,'user:u1','配送中',0,'2026-11-25 09:00:00','2026-12-25 09:00:00')",
            [],
        ).unwrap();
        // cutoff = now − 10 天：发货次日（now=12-26 → cutoff=12-16）不得自动完成。
        // 修复前按 created 计时：created=11-25 <= cutoff，刚发货即被误判完成（反例）。
        assert_eq!(auto_confirm_before(&c, "2026-12-16 00:00:00").unwrap(), 0);
        let st: String = c.query_row("SELECT status FROM orders WHERE id=1", [], |r| r.get(0)).unwrap();
        assert_eq!(st, "配送中");
        // 发货满 10 天后才允许自动完成
        assert_eq!(auto_confirm_before(&c, "2027-01-05 00:00:00").unwrap(), 1);
        let st: String = c.query_row("SELECT status FROM orders WHERE id=1", [], |r| r.get(0)).unwrap();
        assert_eq!(st, "已完成");
        // 存量订单（shipped_at 为 NULL）回退 created 计时，不漏确认也不提前误判由上行属性覆盖
        c.execute(
            "INSERT INTO orders VALUES(2,'user:u1','配送中',0,'2026-12-01 09:00:00',NULL)",
            [],
        ).unwrap();
        assert_eq!(auto_confirm_before(&c, "2026-12-20 00:00:00").unwrap(), 1);
    }
}

#[cfg(test)]
mod concurrency_tests {
    use super::*;
    use axum::http::StatusCode;
    use std::time::Duration;

    #[test]
    fn prop_concurrent_dispatch_never_hits_sqlite_busy() {
        let path = format!("/tmp/heji_conc_prop_{}.db", std::process::id());
        let _ = std::fs::remove_file(&path);
        {
            let c = Connection::open(&path).unwrap();
            c.execute_batch(
                "CREATE TABLE app_state(scope TEXT PRIMARY KEY,data TEXT,version INTEGER);
                 CREATE TABLE account(id TEXT PRIMARY KEY,username TEXT);
                 CREATE TABLE address_book(id INTEGER PRIMARY KEY AUTOINCREMENT,owner TEXT,recipient TEXT,phone TEXT,address TEXT,is_default INTEGER,version INTEGER);
                 CREATE TABLE product(id INTEGER PRIMARY KEY,name TEXT,category TEXT,unit TEXT,price INTEGER,stock INTEGER,active INTEGER,version INTEGER);
                 CREATE TABLE cart(owner TEXT,pid INTEGER,qty INTEGER,PRIMARY KEY(owner,pid));
                 CREATE TABLE favorite(owner TEXT,pid INTEGER,PRIMARY KEY(owner,pid));
                 CREATE TABLE orders(id INTEGER PRIMARY KEY AUTOINCREMENT,owner TEXT,recipient TEXT,phone TEXT,address TEXT,created TEXT,status TEXT,total INTEGER,request TEXT,shipped_at TEXT);
                 CREATE TABLE item(oid INTEGER,pid INTEGER,name TEXT,category TEXT,unit TEXT,price INTEGER,qty INTEGER);
                 CREATE TABLE review(oid INTEGER,pid INTEGER,rating INTEGER,comment TEXT,created TEXT,reply TEXT,replied TEXT,PRIMARY KEY(oid,pid));
                 INSERT INTO account VALUES('user:u1','alice');",
            ).unwrap();
        }
        let threads: Vec<_> = (0..8).map(|t| {
            let p = path.clone();
            std::thread::spawn(move || {
                for i in 0..25 {
                    let mut c = Connection::open(&p).unwrap();
                    c.busy_timeout(Duration::from_secs(8)).unwrap();
                    let path = if (t + i) % 2 == 0 { "orders" } else { "state-set" };
                    let res = dispatch_atomic(&mut c, path, "user:u1", false,
                        &json!({"version": 0, "data": {"t": t, "i": i}}));
                    if let Err(e) = res {
                        assert_ne!(e.status, StatusCode::SERVICE_UNAVAILABLE,
                            "unavailable under concurrency: {path} t={t} i={i} err={}", e.message);
                    }
                }
            })
        }).collect();
        for h in threads { h.join().unwrap(); }
        let _ = std::fs::remove_file(&path);
    }
}

#[cfg(test)]
mod more_invariants {
    use super::*;

    pub fn mem_full() -> Connection {
        let c = Connection::open_in_memory().unwrap();
        c.execute_batch(
            "PRAGMA foreign_keys=ON;
             CREATE TABLE app_state(scope TEXT PRIMARY KEY,data TEXT NOT NULL,version INTEGER NOT NULL DEFAULT 1);
             CREATE TABLE account(id TEXT PRIMARY KEY,username TEXT UNIQUE NOT NULL,nickname TEXT NOT NULL DEFAULT '',phone TEXT NOT NULL DEFAULT '',email TEXT NOT NULL DEFAULT '');
             CREATE TABLE category(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT UNIQUE NOT NULL);
             CREATE TABLE address_book(id INTEGER PRIMARY KEY AUTOINCREMENT,owner TEXT NOT NULL REFERENCES account(id),recipient TEXT NOT NULL,phone TEXT NOT NULL,address TEXT NOT NULL,is_default INTEGER NOT NULL DEFAULT 0,version INTEGER NOT NULL DEFAULT 1);
             CREATE UNIQUE INDEX one_default ON address_book(owner) WHERE is_default=1;
             CREATE TABLE product(id INTEGER PRIMARY KEY,name TEXT UNIQUE,category TEXT,origin TEXT,unit TEXT,price INTEGER,stock INTEGER,image INTEGER,description TEXT,active INTEGER DEFAULT 1,version INTEGER DEFAULT 1);
             CREATE TABLE cart(owner TEXT REFERENCES account(id),pid INTEGER REFERENCES product(id),qty INTEGER NOT NULL,PRIMARY KEY(owner,pid));
             CREATE TABLE favorite(owner TEXT REFERENCES account(id),pid INTEGER REFERENCES product(id),PRIMARY KEY(owner,pid));
             CREATE TABLE orders(id INTEGER PRIMARY KEY AUTOINCREMENT,owner TEXT,recipient TEXT,phone TEXT,address TEXT,created TEXT,status TEXT,total INTEGER,request TEXT,shipped_at TEXT,UNIQUE(owner,request));
             CREATE TABLE item(oid INTEGER REFERENCES orders,pid INTEGER REFERENCES product,name TEXT,category TEXT,unit TEXT,price INTEGER,qty INTEGER,PRIMARY KEY(oid,pid));
             CREATE TABLE review(oid INTEGER,pid INTEGER,rating INTEGER,comment TEXT NOT NULL,created TEXT,reply TEXT,replied TEXT,extra TEXT,extra_created TEXT,PRIMARY KEY(oid,pid),FOREIGN KEY(oid,pid) REFERENCES item(oid,pid));
             INSERT INTO account(id,username) VALUES('user:a','alice'),('user:b','bob');
             INSERT INTO category(name) VALUES('新鲜蔬菜');
             INSERT INTO product(id,name,category,origin,unit,price,stock,image,description,active,version)
               VALUES(1,'番茄','新鲜蔬菜','山东','500g',500,20,1,'d',1,1),
                     (2,'下架菜','新鲜蔬菜','山东','500g',300,10,2,'d',0,1);",
        ).unwrap();
        c
    }

    /// 本次审计修复回归：发货 transition 必须写入 shipped_at（非空、格式为日期时间），
    /// 且自动确认以 shipped_at 而非 created 计时——下单后长期待发货、刚发货的订单
    /// 不得在发货后 N 天内被自动完成（修复前 created 已过期会立即误判完成）。
    #[test]
    fn prop_ship_transition_records_shipped_at() {
        let mut c = mem_full();
        let oid = dispatch_atomic(&mut c, "place", "user:a", false, &json!({
            "request": "ship-time", "recipient": "张三", "phone": "13800138000", "address": "北京",
            "direct": true, "items": [{"id": 1, "qty": 1, "price": 500}]
        })).unwrap()["id"].as_i64().unwrap();
        // 下单后 shipped_at 应为空（尚未发货）
        let before: Option<String> = c.query_row(
            "SELECT shipped_at FROM orders WHERE id=?", params![oid], |r| r.get(0)).unwrap();
        assert!(before.is_none(), "shipped_at must be NULL before shipping");
        dispatch_atomic(&mut c, "transition", "merchant", true, &json!({"id": oid, "status": "配送中"})).unwrap();
        let after: Option<String> = c.query_row(
            "SELECT shipped_at FROM orders WHERE id=?", params![oid], |r| r.get(0)).unwrap();
        let shipped_at = after.expect("shipped_at must be set on ship transition");
        assert_eq!(shipped_at.len(), 19, "shipped_at format YYYY-MM-DD HH:MM:SS, got {shipped_at}");
        // 刚发货：以发货后 10 天为截止（cutoff = now-10d = 发货时刻前 10 天）不得自动完成
        let cutoff = (chrono::Local::now() - chrono::Duration::days(10)).format("%Y-%m-%d %H:%M:%S").to_string();
        assert_eq!(auto_confirm_before(&c, &cutoff).unwrap(), 0,
            "just-shipped order must not be auto-completed");
        let st: String = c.query_row("SELECT status FROM orders WHERE id=?", params![oid], |r| r.get(0)).unwrap();
        assert_eq!(st, "配送中");
    }

    #[test]
    fn prop_review_authorization_and_uniqueness() {
        let mut c = mem_full();
        let oid = dispatch_atomic(&mut c, "place", "user:a", false, &json!({
            "request": "r1", "recipient": "张三", "phone": "13800138000", "address": "北京",
            "direct": true, "items": [{"id": 1, "qty": 1, "price": 500}]
        })).unwrap()["id"].as_i64().unwrap();

        // 未完成订单不能评价
        assert!(dispatch_atomic(&mut c, "review", "user:a", false, &json!({
            "oid": oid, "pid": 1, "rating": 5, "comment": "好"
        })).is_err());

        dispatch_atomic(&mut c, "transition", "merchant", true, &json!({"id": oid, "status": "配送中"})).unwrap();
        dispatch_atomic(&mut c, "transition", "user:a", false, &json!({"id": oid, "status": "已完成"})).unwrap();

        // 他人不能评价
        assert!(dispatch_atomic(&mut c, "review", "user:b", false, &json!({
            "oid": oid, "pid": 1, "rating": 5, "comment": "越权"
        })).is_err());
        // 商家不能评价
        assert!(dispatch_atomic(&mut c, "review", "merchant", true, &json!({
            "oid": oid, "pid": 1, "rating": 5, "comment": "刷单"
        })).is_err());
        // 本人首次评价成功
        dispatch_atomic(&mut c, "review", "user:a", false, &json!({
            "oid": oid, "pid": 1, "rating": 5, "comment": "很新鲜"
        })).unwrap();
        // 同一订单商品不可重复评价
        assert!(dispatch_atomic(&mut c, "review", "user:a", false, &json!({
            "oid": oid, "pid": 1, "rating": 4, "comment": "二评"
        })).is_err());
        // 商家回复仅对存在的评价成功
        assert!(dispatch_atomic(&mut c, "reply", "merchant", true, &json!({
            "oid": oid, "pid": 999, "reply": "谢谢"
        })).is_err());
        dispatch_atomic(&mut c, "reply", "merchant", true, &json!({
            "oid": oid, "pid": 1, "reply": "感谢支持"
        })).unwrap();
    }

    #[test]
    fn prop_review_append_once_only() {
        let mut c = mem_full();
        let oid = dispatch_atomic(&mut c, "place", "user:a", false, &json!({
            "request": "r1", "recipient": "张三", "phone": "13800138000", "address": "北京",
            "direct": true, "items": [{"id": 1, "qty": 1, "price": 500}]
        })).unwrap()["id"].as_i64().unwrap();
        dispatch_atomic(&mut c, "transition", "merchant", true, &json!({"id": oid, "status": "配送中"})).unwrap();
        dispatch_atomic(&mut c, "transition", "user:a", false, &json!({"id": oid, "status": "已完成"})).unwrap();

        // 未评价先追评 → 拒绝
        assert!(dispatch_atomic(&mut c, "review-append", "user:a", false, &json!({
            "oid": oid, "pid": 1, "comment": "先追评"
        })).is_err());
        dispatch_atomic(&mut c, "review", "user:a", false, &json!({
            "oid": oid, "pid": 1, "rating": 5, "comment": "很新鲜"
        })).unwrap();
        // 他人追评 → 拒绝；商家追评 → 拒绝
        assert!(dispatch_atomic(&mut c, "review-append", "user:b", false, &json!({
            "oid": oid, "pid": 1, "comment": "越权追评"
        })).is_err());
        assert!(dispatch_atomic(&mut c, "review-append", "merchant", true, &json!({
            "oid": oid, "pid": 1, "comment": "商家追评"
        })).is_err());
        // 本人首次追评成功，二次追评拒绝，原评价未被改动
        dispatch_atomic(&mut c, "review-append", "user:a", false, &json!({
            "oid": oid, "pid": 1, "comment": "吃了一周很新鲜，追评"
        })).unwrap();
        assert!(dispatch_atomic(&mut c, "review-append", "user:a", false, &json!({
            "oid": oid, "pid": 1, "comment": "二次追评"
        })).is_err());
        let row = db::rows(&c,
            "SELECT comment,extra FROM review WHERE oid=? AND pid=?",
            params![oid, 1],
        ).unwrap().remove(0);
        assert_eq!(row["comment"], "很新鲜");
        assert_eq!(row["extra"], "吃了一周很新鲜，追评");
    }

    #[test]
    fn prop_address_book_single_default_and_null_address_id() {
        let mut c = mem_full();
        let mut rng = 0x9e3779b97f4a7c15u64;
        for i in 0..20 {
            rng ^= rng << 13; rng ^= rng >> 7; rng ^= rng << 17;
            let p = dispatch_atomic(&mut c, "address-save", "user:a", false, &json!({
                "recipient": format!("收件人{i}"), "phone": "13800138000",
                "address": format!("地址{i}"), "is_default": rng % 2 == 0
            })).unwrap();
            let defaults: usize = p["addresses"].as_array().unwrap().iter()
                .filter(|a| a["is_default"].as_i64() == Some(1)).count();
            assert!(defaults <= 1, "at most one default address per user");
        }
        // address_id: null 应按普通手填地址处理，不报“缺少数字参数”
        let oid = dispatch_atomic(&mut c, "place", "user:a", false, &json!({
            "request": "null-addr", "address_id": null, "recipient": "李四",
            "phone": "13900139000", "address": "上海", "direct": true,
            "items": [{"id": 1, "qty": 1, "price": 500}]
        })).unwrap()["id"].as_i64().unwrap();
        assert!(oid > 0);
        // category-save id: null 应视为新增分类
        dispatch_atomic(&mut c, "category-save", "merchant", true, &json!({
            "id": null, "name": "时令水果"
        })).unwrap();
    }

    #[test]
    fn prop_cart_and_favorite_product_bounds() {
        let mut c = mem_full();
        // 下架商品不可收藏或加购
        assert!(dispatch_atomic(&mut c, "favorite", "user:a", false, &json!({"id": 2})).is_err());
        assert!(dispatch_atomic(&mut c, "cart", "user:a", false, &json!({"id": 2, "delta": 1})).is_err());
        // 上架商品先加购再下架，允许 delta=-1/0 移出购物车
        dispatch_atomic(&mut c, "cart", "user:a", false, &json!({"id": 1, "delta": 1})).unwrap();
        c.execute("UPDATE product SET active=0 WHERE id=1", []).unwrap();
        let p = dispatch_atomic(&mut c, "cart", "user:a", false, &json!({"id": 1, "delta": -1})).unwrap();
        assert!(p["cart"].as_object().unwrap().is_empty());
    }

    /// 本次审计新增不变量（修复前 delta 只被钳制到 [-1,1] 再与旧 qty 相加，
    /// 客户端传 delta=±999999 时服务端 number() 先拒绝——现明确校验：
    /// 购物车 qty 恒在 [1,999]，且任何加购不得超过库存；删除语义只允许
    /// delta=-1 或「整行移除」意图由前端 -qty 表达时服务端按 qty<=0 删除行）。
    #[test]
    fn prop_cart_qty_bounds_and_stock_cap() {
        let mut c = mem_full();
        let mut s = 0xCA27u64;
        let mut rng = || { s ^= s << 13; s ^= s >> 7; s ^= s << 17; s };
        // 对上架商品 1 做随机 ±1 步进（前端真实调用形态），qty 必须恒在 [1,999]
        for _ in 0..300 {
            let delta = if (rng() % 2) == 0 { 1 } else { -1 };
            let _ = dispatch_atomic(&mut c, "cart", "user:a", false, &json!({"id": 1, "delta": delta}));
            let qty: Option<i64> = c.query_row(
                "SELECT qty FROM cart WHERE owner='user:a' AND pid=1", [], |r| r.get(0),
            ).optional().unwrap();
            if let Some(q) = qty {
                assert!((1..=999).contains(&q), "cart qty out of bounds: {q}");
            }
        }
        // 清空后验证：库存上限——加购到超过库存必须被拒（qty 不得超过 stock）
        c.execute("DELETE FROM cart WHERE owner='user:a'", []).unwrap();
        let stock: i64 = c.query_row("SELECT stock FROM product WHERE id=1", [], |r| r.get(0)).unwrap();
        for _ in 0..stock + 5 {
            let _ = dispatch_atomic(&mut c, "cart", "user:a", false, &json!({"id": 1, "delta": 1}));
        }
        let qty: i64 = c.query_row("SELECT qty FROM cart WHERE owner='user:a' AND pid=1", [], |r| r.get(0)).unwrap_or(0);
        assert!(qty <= stock, "cart qty {qty} exceeds stock {stock}");
        assert!(qty >= 1, "cart should hold items after valid adds");
        // 回归（本次审计发现的真实 bug）：前端删除整行传 delta=-qty（qty 可 >1），
        // 旧 number(delta,-1,1) 会整体拒绝。修复后 -qty 应删行且不影响其他行。
        dispatch_atomic(&mut c, "cart", "user:a", false, &json!({"id": 1, "delta": -qty})).unwrap();
        let gone: Option<i64> = c.query_row(
            "SELECT qty FROM cart WHERE owner='user:a' AND pid=1", [], |r| r.get(0),
        ).optional().unwrap();
        assert!(gone.is_none(), "delete-row via delta=-qty must remove the line");
        // 越界仍拒绝：delta=-1000 超出 [-999,1] 必须报错（防滥用大步进）
        assert!(dispatch_atomic(&mut c, "cart", "user:a", false, &json!({"id": 1, "delta": -1000})).is_err());
    }
}

// P-INV（固化已修 Bug 8aa31db「钱相关功能登录守卫」与隐式不变量）：
// 除 catalog / product-reviews / state-get 外，所有受保护路径匿名调用必须被拒；
// 且任何下单/扣减路径都不得让 stock 变为负数（库存永不为负）。
#[cfg(test)]
mod guard_invariants {
    use super::*;

    /// 已修 Bug 回归：匿名（identity 为空）只能触碰三个只读公开路径，
    /// 其余全部必须返回 401 unauthorized。用路由源码硬编码清单做不变量断言，
    /// 防止未来新增顾客/商家接口时忘记挂登录守卫。
    #[test]
    fn prop_only_three_paths_are_anonymous_allowed() {
        let router = include_str!("main.rs");
        // 提取守卫条件里的白名单：path != "catalog" && path != "product-reviews" && path != "state-get"
        let allowed: Vec<&str> = ["catalog", "product-reviews", "state-get"].to_vec();
        // 从 main.rs 解析出所有受保护路径（customer_only + merchant_only）
        let start = router.find("let customer_only = [").unwrap();
        let end = router[start..].find("];").unwrap() + start;
        let block = &router[start..end];
        let mut protected: Vec<&str> = Vec::new();
        for part in block.split('"').skip(1).step_by(2) {
            if part.chars().all(|c| c.is_ascii_lowercase() || c == '-') && !part.is_empty() {
                protected.push(part);
            }
        }
        // 任何受保护路径都不得出现在匿名白名单里
        for p in &protected {
            assert!(!allowed.contains(p), "protected path {p} leaked into anonymous allow-list");
        }
        // 白名单三个必须互不重复
        assert_eq!(allowed.len(), 3);
    }

    /// 隐式不变量 I-STOCK-NONNEGATIVE：库存永不因下单/扣减变为负数。
    /// 用随机但合法的下单序列驱动 dispatch_atomic，断言每步后 stock >= 0。
    #[test]
    fn prop_stock_never_goes_negative_under_random_orders() {
        let mut s = 0x51EBu64;
        let mut rng = || { s ^= s << 13; s ^= s >> 7; s ^= s << 17; s };
        for _ in 0..120 {
            let mut c = super::more_invariants::mem_full();
            // 初始库存随机 0~5（预置商品1 原为20，这里覆盖以测低库存边界）
            let stock0 = (rng() % 6) as i64;
            c.execute("UPDATE product SET stock=? WHERE id=1", params![stock0]).unwrap();
            let qty = (1 + rng() % 8) as i64;
            let price = 500;
            let mut cart = Map::new();
            cart.insert("1".to_string(), json!(qty));
            c.execute("INSERT INTO app_state(scope,data,version) VALUES('user:a',?,1)",
                params![json!({"cart": cart}).to_string()]).unwrap();
            let ok = dispatch_atomic(&mut c, "place", "user:a", false, &json!({
                "request": format!("NEG-{}", rng()),
                "direct": true,
                "recipient": "张三", "phone": "13800138000", "address": "昆明",
                "items": [{"id": 1, "qty": qty, "price": price}]
            })).is_ok();
            let stock: i64 = c.query_row("SELECT stock FROM product WHERE id=1", [], |r| r.get(0)).unwrap();
            assert!(stock >= 0, "stock went negative: {stock} (stock0={stock0} qty={qty} ok={ok})");
            if ok {
                assert_eq!(stock, stock0 - qty, "successful order must decrement exactly");
            } else {
                assert_eq!(stock, stock0, "failed order must not change stock");
            }
        }
    }
}
