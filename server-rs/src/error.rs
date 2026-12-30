//! 统一错误类型与参数校验。

use axum::http::StatusCode;
use axum::response::{IntoResponse, Response};
use axum::Json;
use serde_json::json;

#[derive(Debug)]
pub struct ApiError {
    pub status: StatusCode,
    pub message: String,
}

impl ApiError {
    pub fn bad(msg: impl Into<String>) -> Self {
        Self { status: StatusCode::BAD_REQUEST, message: msg.into() }
    }
    pub fn unauthorized() -> Self {
        Self { status: StatusCode::UNAUTHORIZED, message: "请先登录或重新登录".into() }
    }
    pub fn forbidden() -> Self {
        Self { status: StatusCode::FORBIDDEN, message: "当前账号无权访问".into() }
    }
    pub fn conflict() -> Self {
        Self { status: StatusCode::CONFLICT, message: "商品名称重复或数据冲突".into() }
    }
    pub fn unavailable() -> Self {
        Self { status: StatusCode::SERVICE_UNAVAILABLE, message: "数据库繁忙，请稍后再试".into() }
    }
}

impl IntoResponse for ApiError {
    fn into_response(self) -> Response {
        (self.status, Json(json!({"error": self.message}))).into_response()
    }
}

pub type ApiResult<T> = Result<T, ApiError>;

pub fn ensure(ok: bool, msg: impl Into<String>) -> ApiResult<()> {
    if ok { Ok(()) } else { Err(ApiError::bad(msg)) }
}

/// 读取必填字符串，去掉首尾空白并限制长度。
pub fn string(d: &serde_json::Value, key: &str, size: usize) -> ApiResult<String> {
    let v = d.get(key).and_then(|x| x.as_str()).unwrap_or("");
    let trimmed = v.trim();
    ensure(!trimmed.is_empty() && trimmed.chars().count() <= size, "请检查必填项和文字长度")?;
    Ok(trimmed.to_string())
}

/// 读取整数；JSON 数字必须是整数且在 [low, high] 内。
pub fn number(v: Option<&serde_json::Value>, low: i64, high: i64) -> ApiResult<i64> {
    let n = v.and_then(|x| x.as_i64()).ok_or_else(|| ApiError::bad("数值超出范围或不是整数"))?;
    ensure(n >= low && n <= high, "数值超出范围或不是整数")?;
    Ok(n)
}

impl From<rusqlite::Error> for ApiError {
    fn from(e: rusqlite::Error) -> Self {
        match e {
            rusqlite::Error::SqliteFailure(ref err, _) => {
                if err.code == rusqlite::ErrorCode::ConstraintViolation {
                    ApiError::conflict()
                } else {
                    ApiError::unavailable()
                }
            }
            _ => ApiError::bad("参数错误"),
        }
    }
}
