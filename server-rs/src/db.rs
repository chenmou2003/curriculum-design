//! 禾集业务层。价格单位为分，库存单位为销售规格。
//! 与原 Python service.py 使用同一份 market.db，保证历史数据兼容。

use base64::Engine;
use chrono::{Duration, Local};
use rusqlite::{params, Connection, OptionalExtension};
use serde_json::{json, Map, Value};
use std::collections::HashMap;
use std::ops::{Deref, DerefMut};
use std::path::PathBuf;
use std::sync::{LazyLock, Mutex};

pub const CATEGORIES: [&str; 4] = ["新鲜蔬菜", "时令水果", "禽蛋肉类", "粮油杂货"];

// (名称, 分类下标, 产地, 规格, 价格分, 库存, 图片号, 描述)
pub const GOODS: [(&str, usize, &str, &str, i64, i64, i64, &str); 12] = [
    ("串甜小番茄", 0, "山东 · 寿光", "500g / 份", 890, 52, 1, "连枝采收，果肉多汁，适合沙拉或煮汤。"),
    ("高山蓝莓", 1, "云南 · 玉溪", "125g / 盒", 1680, 28, 16, "果香清甜，冷藏后口感更佳。"),
    ("散养鲜鸡蛋", 2, "陕西 · 宝鸡", "10枚 / 盒", 1590, 38, 14, "早餐水煮或蒸制皆宜，请充分加热。"),
    ("沙地胡萝卜", 0, "陕西 · 榆林", "500g / 份", 450, 8, 10, "肉质细密，适合炖汤和清炒。"),
    ("洛川红富士", 1, "陕西 · 延安", "1kg / 袋", 1290, 65, 2, "爽脆多汁，适合鲜食或制作果汁。"),
    ("翠绿西兰花", 0, "云南 · 昆明", "400g / 份", 690, 25, 7, "花球紧实，洗净后焯水清炒。"),
    ("东北长粒米", 3, "黑龙江 · 五常", "2.5kg / 袋", 3980, 19, 8, "米粒细长，建议阴凉干燥处密封保存。"),
    ("奶油草莓", 1, "辽宁 · 丹东", "300g / 盒", 2390, 6, 11, "果肉柔软，建议收到后当天食用。"),
    ("黄心土豆", 0, "甘肃 · 定西", "1kg / 袋", 590, 42, 9, "口感粉糯，适合炖煮，避光存放。"),
    ("鲜嫩菠菜", 0, "陕西 · 咸阳", "300g / 把", 390, 23, 18, "叶片鲜嫩，适合凉拌或做汤。"),
    ("麒麟西瓜", 1, "海南 · 文昌", "约3kg / 个", 2980, 14, 3, "果肉清甜，切开后冷藏保存。"),
    ("红甜椒", 0, "山东 · 潍坊", "500g / 份", 790, 31, 19, "清脆微甜，适合配色炒菜。"),
];

pub fn db_path() -> PathBuf {
    if let Ok(dir) = std::env::var("HEJI_DB_DIR") {
        return PathBuf::from(dir).join("market.db");
    }
    PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("..").join("data").join("market.db")
}

pub fn connect() -> Result<Connection, rusqlite::Error> {
    let c = Connection::open(db_path())?;
    c.busy_timeout(std::time::Duration::from_secs(8))?;
    c.execute_batch(
        "PRAGMA foreign_keys=ON;
         PRAGMA journal_mode=WAL;
         PRAGMA synchronous=NORMAL;
         PRAGMA temp_store=MEMORY;
         PRAGMA cache_size=-8000;",
    )?;
    Ok(c)
}

static CONN_POOL: LazyLock<Mutex<HashMap<PathBuf, Vec<Connection>>>> =
    LazyLock::new(|| Mutex::new(HashMap::new()));

/// 复用已打开的 SQLite 连接（按 db_path 分桶），避免每次请求重复 open 与解析 schema。
pub struct PooledConn {
    path: PathBuf,
    conn: Option<Connection>,
}

impl Deref for PooledConn {
    type Target = Connection;
    fn deref(&self) -> &Self::Target {
        self.conn.as_ref().expect("connection active")
    }
}

impl DerefMut for PooledConn {
    fn deref_mut(&mut self) -> &mut Self::Target {
        self.conn.as_mut().expect("connection active")
    }
}

impl Drop for PooledConn {
    fn drop(&mut self) {
        if let Some(c) = self.conn.take() {
            if let Ok(mut map) = CONN_POOL.lock() {
                let list = map.entry(self.path.clone()).or_default();
                if list.len() < 16 {
                    list.push(c);
                }
            }
        }
    }
}

pub fn pool_get() -> Result<PooledConn, rusqlite::Error> {
    let path = db_path();
    let cached = CONN_POOL
        .lock()
        .ok()
        .and_then(|mut map| map.get_mut(&path).and_then(|v| v.pop()));
    let conn = match cached {
        Some(c) => c,
        None => connect()?,
    };
    Ok(PooledConn { path, conn: Some(conn) })
}

pub fn init() -> Result<(), rusqlite::Error> {
    let c = connect()?;
    c.execute_batch(
        "
  CREATE TABLE IF NOT EXISTS product(
   id INTEGER PRIMARY KEY,name TEXT UNIQUE,category TEXT,origin TEXT,unit TEXT,
   price INTEGER CHECK(price>0),stock INTEGER CHECK(stock>=0),image INTEGER,
   description TEXT,active INTEGER DEFAULT 1,version INTEGER DEFAULT 1,game TEXT DEFAULT '');
  CREATE TABLE IF NOT EXISTS category(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT UNIQUE COLLATE NOCASE NOT NULL);
  CREATE TABLE IF NOT EXISTS photo(id INTEGER PRIMARY KEY AUTOINCREMENT,data BLOB NOT NULL);
  CREATE TABLE IF NOT EXISTS review(oid INTEGER,pid INTEGER,rating INTEGER CHECK(rating BETWEEN 1 AND 5),
   comment TEXT NOT NULL,created TEXT,reply TEXT,replied TEXT,PRIMARY KEY(oid,pid),
   FOREIGN KEY(oid,pid) REFERENCES item(oid,pid));
  CREATE TABLE IF NOT EXISTS account(
    id TEXT PRIMARY KEY,username TEXT UNIQUE COLLATE NOCASE NOT NULL,
    salt BLOB NOT NULL,digest BLOB NOT NULL,rounds INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS address_book(
   id INTEGER PRIMARY KEY AUTOINCREMENT,owner TEXT NOT NULL REFERENCES account(id),
   recipient TEXT NOT NULL,phone TEXT NOT NULL,address TEXT NOT NULL,
   is_default INTEGER NOT NULL DEFAULT 0,version INTEGER NOT NULL DEFAULT 1);
  CREATE UNIQUE INDEX IF NOT EXISTS one_default ON address_book(owner) WHERE is_default=1;
  CREATE INDEX IF NOT EXISTS by_customer ON address_book(owner);
  CREATE TABLE IF NOT EXISTS cart(
    owner TEXT REFERENCES account(id),pid INTEGER REFERENCES product(id),
    qty INTEGER NOT NULL CHECK(qty BETWEEN 1 AND 999),PRIMARY KEY(owner,pid));
  CREATE TABLE IF NOT EXISTS favorite(
    owner TEXT REFERENCES account(id),pid INTEGER REFERENCES product(id),
    PRIMARY KEY(owner,pid));
  CREATE TABLE IF NOT EXISTS orders(
   id INTEGER PRIMARY KEY AUTOINCREMENT,owner TEXT,recipient TEXT,phone TEXT,address TEXT,
   created TEXT,status TEXT,total INTEGER,request TEXT,shipped_at TEXT,UNIQUE(owner,request));
  CREATE TABLE IF NOT EXISTS item(
   oid INTEGER REFERENCES orders,pid INTEGER REFERENCES product,name TEXT,category TEXT,
   unit TEXT,price INTEGER,qty INTEGER CHECK(qty>0),PRIMARY KEY(oid,pid));
  CREATE INDEX IF NOT EXISTS by_owner ON orders(owner,id);
  CREATE INDEX IF NOT EXISTS by_status_created ON orders(status,created);
  CREATE INDEX IF NOT EXISTS review_by_pid ON review(pid,created);
  CREATE TABLE IF NOT EXISTS app_state(
   scope TEXT PRIMARY KEY,data TEXT NOT NULL,version INTEGER NOT NULL DEFAULT 1);
  ",
    )?;

    // 向已有数据库补列，保留历史账号、订单和收藏。
    let columns: Vec<String> = c
        .prepare("PRAGMA table_info(account)")?
        .query_map([], |r| r.get::<_, String>(1))?
        .filter_map(Result::ok)
        .collect();
    for (name, definition) in [
        ("nickname", "TEXT NOT NULL DEFAULT ''"),
        ("phone", "TEXT NOT NULL DEFAULT ''"),
        ("email", "TEXT NOT NULL DEFAULT ''"),
        ("enabled", "INTEGER NOT NULL DEFAULT 1"),
        ("revision", "INTEGER NOT NULL DEFAULT 1"),
    ] {
        if !columns.iter().any(|x| x == name) {
            c.execute(&format!("ALTER TABLE account ADD COLUMN {name} {definition}"), [])?;
        }
    }
    // product.game：街机广告绑定（旧库惰性迁移；绑定幂等，每次启动执行）
    {
        let exists: i64 = c.query_row(
            "SELECT count(*) FROM pragma_table_info('product') WHERE name='game'", [], |r| r.get(0))?;
        if exists == 0 {
            c.execute("ALTER TABLE product ADD COLUMN game TEXT DEFAULT ''", [])?;
        }
        c.execute("UPDATE product SET game='snake' WHERE name='沙地胡萝卜' AND (game IS NULL OR game='')", [])?;
        c.execute("UPDATE product SET game='pac' WHERE name='翠绿西兰花' AND (game IS NULL OR game='')", [])?;
        c.execute("UPDATE product SET game='tetris' WHERE name='东北长粒米' AND (game IS NULL OR game='')", [])?;
        c.execute("UPDATE product SET game='match' WHERE name='奶油草莓' AND (game IS NULL OR game='')", [])?;
    }
    // orders.shipped_at：发货时间（旧库惰性迁移）。自动确认收货必须按发货时间计，
    // 不能按 created（下单时间）计，否则长期待发货的订单刚发货就会被立刻自动确认。
    // 存量「配送中」订单的发货时间不可考：迁移时以 created 回填（保守下限：
    // 最晚在下单后 N 天自动确认，与历史行为一致；新订单从此按真实发货时间计）。
    {
        let exists: i64 = c.query_row(
            "SELECT count(*) FROM pragma_table_info('orders') WHERE name='shipped_at'", [], |r| r.get(0))?;
        if exists == 0 {
            c.execute("ALTER TABLE orders ADD COLUMN shipped_at TEXT", [])?;
            c.execute("UPDATE orders SET shipped_at=created WHERE status='配送中' AND shipped_at IS NULL", [])?;
        }
    }

    // review 表追加追评字段（旧库迁移，保留历史评价）
    let review_columns: Vec<String> = c
        .prepare("PRAGMA table_info(review)")?
        .query_map([], |r| r.get::<_, String>(1))?
        .filter_map(Result::ok)
        .collect();
    for (name, definition) in [("extra", "TEXT"), ("extra_created", "TEXT")] {
        if !review_columns.iter().any(|x| x == name) {
            c.execute(&format!("ALTER TABLE review ADD COLUMN {name} {definition}"), [])?;
        }
    }

    let has_category: bool = c
        .query_row("SELECT 1 FROM category LIMIT 1", [], |_| Ok(true))
        .optional()?
        .unwrap_or(false);
    if !has_category {
        for name in CATEGORIES {
            c.execute("INSERT INTO category(name) VALUES(?)", params![name])?;
        }
        c.execute(
            "INSERT OR IGNORE INTO category(name) SELECT DISTINCT category FROM product",
            [],
        )?;
    }

    // 预置买家演示账号（heji_demo / heji2026），供开箱即用演示，零启动计算开销
    const DEMO_UID: &str = "user:demo0000000000000000000000000001";
    const DEMO_SALT: [u8; 16] = [
        104, 101, 106, 105, 95, 100, 101, 109, 111, 95, 115, 97, 108, 116, 49, 54,
    ];
    const DEMO_DIGEST: [u8; 32] = [
        154, 3, 237, 87, 22, 91, 164, 87, 176, 50, 175, 128, 201, 195, 239, 246,
        45, 161, 127, 65, 86, 172, 218, 168, 169, 229, 239, 180, 251, 40, 179, 42,
    ];
    c.execute(
        "INSERT OR IGNORE INTO account(id,username,salt,digest,rounds,nickname) VALUES(?,?,?,?,?,?)",
        params![DEMO_UID, "heji_demo", DEMO_SALT.to_vec(), DEMO_DIGEST.to_vec(), 600_000i64, "禾集演示买家"],
    )?;
    let has_demo_addr: bool = c
        .query_row("SELECT 1 FROM address_book WHERE owner=? LIMIT 1", params![DEMO_UID], |_| Ok(true))
        .optional()?
        .unwrap_or(false);
    if !has_demo_addr {
        c.execute(
            "INSERT INTO address_book(owner,recipient,phone,address,is_default) VALUES(?,?,?,?,1)",
            params![DEMO_UID, "禾集演示买家", "13800138000", "陕西省西安市雁塔区科技路 100 号"],
        )?;
    }

    let count: i64 = c.query_row("SELECT count(*) FROM product", [], |r| r.get(0))?;
    if count > 0 {
        return Ok(());
    }
    for (name, k, origin, unit, price, stock, image, desc) in GOODS {
        c.execute(
            "INSERT INTO product(name,category,origin,unit,price,stock,image,description) VALUES(?,?,?,?,?,?,?,?)",
            params![name, CATEGORIES[k], origin, unit, price, stock, image, desc],
        )?;
    }
    // 历史示例订单发生在初始库存盘点之前
    for i in 0usize..60 {
        let date = Local::now() - Duration::days((i / 2) as i64) - Duration::minutes((i * 2) as i64);
        let p = GOODS[(i * 7 + i / 3) % GOODS.len()];
        let qty_i = 1 + i % 4;
        let qty: i64 = qty_i as i64;
        c.execute(
            "INSERT INTO orders(owner,recipient,phone,address,created,status,total) VALUES(?,?,?,?,?,?,?)",
            params![
                "demo",
                "示例顾客",
                "13800000000",
                "示例自提点",
                date.format("%Y-%m-%d %H:%M:%S").to_string(),
                "已完成",
                p.4 * qty
            ],
        )?;
        let oid = c.last_insert_rowid();
        c.execute(
            "INSERT INTO item VALUES(?,?,?,?,?,?,?)",
            params![oid, i32::try_from(GOODS.iter().position(|g| g.0 == p.0).unwrap()).unwrap() + 1, p.0, CATEGORIES[p.1], p.3, p.4, qty],
        )?;
    }
    Ok(())
}

/// 把一行结果转成 JSON 对象
pub fn value_of(v: rusqlite::types::ValueRef<'_>) -> Value {
    match v {
        rusqlite::types::ValueRef::Null => Value::Null,
        rusqlite::types::ValueRef::Integer(i) => json!(i),
        rusqlite::types::ValueRef::Real(f) => json!(f),
        rusqlite::types::ValueRef::Text(t) => {
            json!(String::from_utf8_lossy(t).into_owned())
        }
        rusqlite::types::ValueRef::Blob(b) => json!(base64::engine::general_purpose::STANDARD.encode(b)),
    }
}

pub fn rows<P: rusqlite::Params>(
    c: &Connection,
    sql: &str,
    params: P,
) -> Result<Vec<Value>, rusqlite::Error> {
    let mut stmt = c.prepare(sql)?;
    let names: Vec<String> = stmt.column_names().iter().map(|s| s.to_string()).collect();
    let mapped = stmt.query_map(params, |row| {
        let mut obj = Map::new();
        for (i, name) in names.iter().enumerate() {
            obj.insert(name.clone(), value_of(row.get_ref(i)?));
        }
        Ok(Value::Object(obj))
    })?;
    let mut out = Vec::new();
    for r in mapped {
        out.push(r?);
    }
    Ok(out)
}
