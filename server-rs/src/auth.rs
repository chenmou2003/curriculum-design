//! 顾客身份与商家会话。顾客注册不接受角色字段。

use crate::db;
use crate::error::{ensure, ApiError, ApiResult};
use chrono::Utc;
use pbkdf2::pbkdf2_hmac;
use rand::RngCore;
use base64::Engine;
use rusqlite::{params, OptionalExtension};
use serde_json::{json, Value};
use sha2::Sha256;
use std::collections::HashMap;
use std::sync::Mutex;
use std::time::{Instant, SystemTime, UNIX_EPOCH};

const ROUNDS: u32 = 600_000;

pub struct Sessions {
    inner: Mutex<HashMap<String, (String, Instant, i64)>>,
}

impl Sessions {
    pub fn new() -> Self {
        Self { inner: Mutex::new(HashMap::new()) }
    }

    fn identity(&self, token: &str, logout: bool) -> Option<(String, i64)> {
        let mut map = self.inner.lock().unwrap();
        let now = Instant::now();
        map.retain(|_, v| v.1 > now);
        let entry = map.get(token)?.clone();
        if logout || entry.1 <= now {
            map.remove(token);
            return None;
        }
        Some((entry.0, entry.2))
    }

    fn issue(&self, id: &str, revision: i64) -> String {
        let mut bytes = [0u8; 32];
        rand::thread_rng().fill_bytes(&mut bytes);
        let token = base64::engine::general_purpose::URL_SAFE_NO_PAD.encode(bytes);
        let mut map = self.inner.lock().unwrap();
        let now = Instant::now();
        map.retain(|_, v| v.1 > now);
        map.insert(token.clone(), (id.to_string(), now + std::time::Duration::from_secs(7200), revision));
        token
    }
}

fn digest(password: &str, salt: &[u8], rounds: u32) -> Vec<u8> {
    let mut out = vec![0u8; 32];
    pbkdf2_hmac::<Sha256>(password.as_bytes(), salt, rounds, &mut out);
    out
}

fn constant_eq(a: &[u8], b: &[u8]) -> bool {
    if a.len() != b.len() {
        return false;
    }
    let mut diff = 0u8;
    for (x, y) in a.iter().zip(b.iter()) {
        diff |= x ^ y;
    }
    diff == 0
}

/// 校验用户名：2 至 24 位汉字、字母、数字或下划线。
fn valid_name(name: &str) -> bool {
    let len = name.chars().count();
    if len < 2 || len > 24 {
        return false;
    }
    name.chars().all(|c| {
        c.is_ascii_alphanumeric()
            || c == '_'
            || ('\u{4e00}'..='\u{9fff}').contains(&c)
    })
}

fn authenticate(route: &str, d: &Value) -> ApiResult<(String, String, i64)> {
    let password = d.get("password").and_then(|x| x.as_str()).unwrap_or("");
    ensure(!password.is_empty() && password.chars().count() <= 128, "请输入密码")?;
    if route == "admin-login" {
        let expected = std::env::var("HEJI_PASSWORD").unwrap_or_else(|_| "heji2026".into());
        ensure(constant_eq(password.as_bytes(), expected.as_bytes()), "商家口令错误")?;
        return Ok(("admin".into(), "商家管理员".into(), 0));
    }

    let name = d.get("username").and_then(|x| x.as_str()).unwrap_or("").trim();
    ensure(valid_name(name), "用户名为 2 至 24 位汉字、字母、数字或下划线")?;
    let c = db::connect()?;
    if route == "register" {
        ensure(
            password.chars().count() >= 8 && !password.trim().is_empty(),
            "密码至少 8 位，不能全为空格",
        )?;
        let mut salt = [0u8; 16];
        rand::thread_rng().fill_bytes(&mut salt);
        let digest = digest(password, &salt, ROUNDS);
        let uid = format!("user:{}", hex(&{
            let mut b = [0u8; 16];
            rand::thread_rng().fill_bytes(&mut b);
            b
        }));
        match c.execute(
            "INSERT INTO account(id,username,salt,digest,rounds) VALUES(?,?,?,?,?)",
            params![uid, name, salt.to_vec(), digest, ROUNDS as i64],
        ) {
            Ok(_) => Ok((uid, name.to_string(), 1)),
            Err(rusqlite::Error::SqliteFailure(ref e, _))
                if e.code == rusqlite::ErrorCode::ConstraintViolation =>
            {
                Err(ApiError::bad("用户名已注册，请直接登录或更换用户名"))
            }
            Err(e) => Err(e.into()),
        }
    } else {
        let row: Option<(String, Vec<u8>, i64, Vec<u8>)> = c
            .query_row(
                "SELECT id,salt,rounds,digest FROM account WHERE username=?",
                params![name],
                |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?, r.get(3)?)),
            )
            .optional()?;
        let (id, salt, rounds, stored) = row.ok_or_else(|| ApiError::bad("用户名或密码错误"))?;
        let computed = digest(password, &salt, rounds as u32);
        ensure(constant_eq(&computed, &stored), "用户名或密码错误")?;
        let enabled: i64 = c.query_row(
            "SELECT enabled FROM account WHERE id=?",
            params![&id],
            |r| r.get(0),
        )?;
        let revision: i64 = c.query_row(
            "SELECT revision FROM account WHERE id=?",
            params![&id],
            |r| r.get(0),
        )?;
        ensure(enabled == 1, "账号已停用，请联系商家")?;
        Ok((id, name.to_string(), revision))
    }
}

fn hex(bytes: &[u8]) -> String {
    const HEX: &[u8; 16] = b"0123456789abcdef";
    let mut s = String::with_capacity(bytes.len() * 2);
    for b in bytes {
        s.push(HEX[(b >> 4) as usize] as char);
        s.push(HEX[(b & 15) as usize] as char);
    }
    s
}

pub fn issue(route: &str, d: &Value, sessions: &Sessions) -> ApiResult<Value> {
    let (uid, name, revision) = authenticate(route, d)?;
    let token = sessions.issue(&uid, revision);
    Ok(json!({"token": token, "username": name}))
}

/// 校验会话有效性。返回 (user_id, is_admin)。
pub fn identity(token: &str, logout: bool, sessions: &Sessions) -> ApiResult<Option<(String, bool)>> {
    let Some((id, revision)) = sessions.identity(token, logout) else {
        return Ok(None);
    };
    if id == "admin" {
        return Ok(Some((id, true)));
    }
    let c = db::connect()?;
    let valid: Option<i64> = c
        .query_row(
            "SELECT 1 FROM account WHERE id=? AND enabled=1 AND revision=?",
            params![id, revision],
            |r| r.get(0),
        )
        .optional()?;
    if valid.is_none() {
        sessions.identity(token, true);
        return Ok(None);
    }
    Ok(Some((id, false)))
}

pub fn change_password(user: &str, d: &Value) -> ApiResult<Value> {
    let current = d.get("current").and_then(|x| x.as_str()).unwrap_or("");
    let new = d.get("password").and_then(|x| x.as_str()).unwrap_or("");
    ensure(!current.is_empty() && current.chars().count() <= 128, "请填写原密码")?;
    ensure(
        new.chars().count() >= 8 && new.chars().count() <= 128 && !new.trim().is_empty(),
        "新密码为 8 至 128 位，不能全为空格",
    )?;
    ensure(current != new, "新密码不能与原密码相同")?;

    let mut c = db::connect()?;
    let tx = c.transaction()?;
    let row: Option<(Vec<u8>, Vec<u8>, i64, i64)> = tx
        .query_row(
            "SELECT salt,digest,rounds,revision FROM account WHERE id=? AND enabled=1",
            params![user],
            |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?, r.get(3)?)),
        )
        .optional()?;
    let (salt, stored, rounds, revision) = row.ok_or_else(|| ApiError::bad("账号不可用"))?;
    let computed = digest(current, &salt, rounds as u32);
    ensure(constant_eq(&computed, &stored), "原密码不正确")?;
    let mut new_salt = [0u8; 16];
    rand::thread_rng().fill_bytes(&mut new_salt);
    let new_digest = digest(new, &new_salt, ROUNDS);
    let changed = tx.execute(
        "UPDATE account SET salt=?,digest=?,rounds=?,revision=revision+1 WHERE id=? AND revision=? AND enabled=1",
        params![new_salt.to_vec(), new_digest, ROUNDS as i64, user, revision],
    )?;
    ensure(changed == 1, "账号状态已变化，请重新登录")?;
    tx.commit()?;
    Ok(json!({}))
}

/// 当前时间戳（秒），用于生成衣求等幂等键。
#[allow(dead_code)]
pub fn now_secs() -> i64 {
    SystemTime::now().duration_since(UNIX_EPOCH).unwrap_or_default().as_secs() as i64
}

#[allow(dead_code)]
pub fn now_iso() -> String {
    Utc::now().format("%Y-%m-%d %H:%M:%S").to_string()
}

#[cfg(test)]
mod property_tests {
    use super::*;

    #[test]
    fn prop_session_tokens_unforgeable_and_revocable() {
        let mut s = 0x70A3Eu64;
        let mut rng = || { s ^= s << 13; s ^= s >> 7; s ^= s << 17; s };
        let sessions = Sessions::new();
        let auth = json!({"password": "heji2026"});
        for i in 0..100 {
            let tok = issue("admin-login", &auth, &sessions).unwrap()["token"].as_str().unwrap().to_string();
            assert_eq!(identity(&tok, false, &sessions).unwrap(), Some(("admin".into(), true)));
            // 随机伪造 token 不可通过
            let mut fake = [0u8; 32];
            for b in &mut fake { *b = (rng() & 0xff) as u8; }
            let fake_tok = base64::engine::general_purpose::URL_SAFE_NO_PAD.encode(fake);
            assert_eq!(identity(&fake_tok, false, &sessions).unwrap(), None);
            // 篡改 token 不可通过
            let mut tampered = tok.clone();
            tampered.pop();
            tampered.push(if tok.ends_with('A') { 'B' } else { 'A' });
            assert_eq!(identity(&tampered, false, &sessions).unwrap(), None);
            // logout 后失效且不可复用
            assert_eq!(identity(&tok, true, &sessions).unwrap(), None);
            assert_eq!(identity(&tok, false, &sessions).unwrap(), None);
            if i % 10 == 0 { assert!(!tok.is_empty()); }
        }
    }

    #[test]
    fn prop_password_digest_is_deterministic_and_salt_sensitive() {
        let mut s = 0x5A17u64;
        let mut rng = || { s ^= s << 13; s ^= s >> 7; s ^= s << 17; s };
        for _ in 0..30 {
            let mut salt = [0u8; 16];
            let mut other = [0u8; 16];
            for b in &mut salt { *b = (rng() & 0xff) as u8; }
            for b in &mut other { *b = (rng() & 0xff) as u8; }
            let a = digest("correct horse battery staple", &salt, 1000);
            let b = digest("correct horse battery staple", &salt, 1000);
            let c = digest("correct horse battery staple", &other, 1000);
            let d = digest("wrong horse battery staple", &salt, 1000);
            assert_eq!(a, b);
            assert_ne!(a, c);
            assert_ne!(a, d);
            assert!(constant_eq(&a, &b));
            assert!(!constant_eq(&a, &d));
        }
    }

    #[test]
    fn demo_buyer_and_merchant_credentials_match() {
        const DEMO_SALT: [u8; 16] = [
            104, 101, 106, 105, 95, 100, 101, 109, 111, 95, 115, 97, 108, 116, 49, 54,
        ];
        const DEMO_DIGEST: [u8; 32] = [
            154, 3, 237, 87, 22, 91, 164, 87, 176, 50, 175, 128, 201, 195, 239, 246,
            45, 161, 127, 65, 86, 172, 218, 168, 169, 229, 239, 180, 251, 40, 179, 42,
        ];
        assert!(constant_eq(&digest("heji2026", &DEMO_SALT, ROUNDS), &DEMO_DIGEST));
        let sessions = Sessions::new();
        let res = issue("admin-login", &json!({"password": "heji2026"}), &sessions).unwrap();
        assert_eq!(res["username"], json!("商家管理员"));
        assert_eq!(identity(res["token"].as_str().unwrap(), false, &sessions).unwrap(), Some(("admin".into(), true)));
    }
}
