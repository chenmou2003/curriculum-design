//! 禾集 · Rust 后端（Axum + SQLite）
//! 单端口提供静态前端与 API，方便课程设计演示与云原生预览。

mod auth;
mod db;
mod error;
mod service;

use auth::Sessions;
use axum::extract::{Path, State};
use axum::http::{header, HeaderMap, HeaderValue, Method, StatusCode};
use axum::response::{IntoResponse, Response};
use axum::routing::{get, post};
use axum::{Json, Router};
use error::{ApiError, ApiResult};
use rusqlite::OptionalExtension;
use serde_json::{json, Value};
use std::net::SocketAddr;
use std::path::PathBuf;
use std::sync::Arc;
use tower_http::cors::CorsLayer;
use tower_http::services::ServeDir;

#[derive(Clone)]
struct AppState {
    sessions: Arc<Sessions>,
    origin: String,
}

fn origin_ok(headers: &HeaderMap, expected: &str) -> bool {
    // 通配符模式（HEJI_ORIGIN='*'）：允许任意来源，便于云原生预览与本地开发。
    if expected == "*" {
        return true;
    }
    let origin = headers.get(header::ORIGIN).and_then(|v| v.to_str().ok()).unwrap_or(expected);
    origin == expected
}

fn json_response(status: StatusCode, data: Value) -> Response {
    (status, Json(data)).into_response()
}

async fn api_handler(
    State(state): State<AppState>,
    headers: HeaderMap,
    uri: axum::http::Uri,
    body: axum::body::Bytes,
) -> Response {
    if !origin_ok(&headers, &state.origin) {
        return StatusCode::FORBIDDEN.into_response();
    }
    let path = uri
        .path()
        .trim_start_matches('/')
        .trim_start_matches("api/")
        .to_string();

    // PBKDF2 600k 轮与 SQLite 都是同步 CPU/IO 操作：放进阻塞线程池，
    // 避免并发登录/改密把 Tokio 调度线程占满、拖慢普通读接口。
    let result: ApiResult<Value> = tokio::task::spawn_blocking(move || {
        let limit = if path == "save" || path == "upload" {
            2_900_000
        } else if path == "state-set" {
            262_144
        } else {
            65_536
        };
        if body.is_empty() || body.len() > limit {
            return Err(ApiError::bad("请求体过大或为空"));
        }
        let d: Value = serde_json::from_slice(&body).map_err(|_| ApiError::bad("请求格式错误"))?;
        if !d.is_object() {
            return Err(ApiError::bad("请求格式错误"));
        }

        let token = headers
            .get(header::AUTHORIZATION)
            .and_then(|v| v.to_str().ok())
            .unwrap_or("");
        let logout = path == "logout";
        let identity = auth::identity(token, logout, &state.sessions)?;

        if matches!(path.as_str(), "login" | "register" | "admin-login") {
            return auth::issue(&path, &d, &state.sessions);
        }
        if logout {
            return Ok(json!({}));
        }
        if path != "catalog" && path != "product-reviews" && path != "state-get" {
            if identity.is_none() {
                return Err(ApiError::unauthorized());
            }
        }
        let (user, admin) = identity.unwrap_or_default();

        let customer_only = [
            "review", "review-append", "orders", "place", "personal", "cart", "favorite", "profile",
            "profile-save", "password", "address-save", "address-delete", "address-default",
            "sign-in",
        ];
        let merchant_only = [
            "categories", "category-save", "category-delete", "reviews", "reply", "products",
            "save", "upload", "stats", "all", "users", "user-status",
        ];
        if (admin && customer_only.contains(&path.as_str()))
            || (!admin && merchant_only.contains(&path.as_str()))
        {
            return Err(ApiError::forbidden());
        }
        if path == "password" {
            return auth::change_password(&user, &d);
        }
        if path == "catalog" {
            // 允许匿名浏览，但登录用户沿用自身身份
        }
        service::dispatch(&path, &user, admin, &d)
    })
    .await
    .unwrap_or_else(|_| Err(ApiError::unavailable()));

    match result {
        Ok(data) => json_response(StatusCode::OK, data),
        Err(e) => e.into_response(),
    }
}

async fn photo_handler(Path(id): Path<String>) -> Response {
    let Ok(n) = id.parse::<i64>() else {
        return StatusCode::NOT_FOUND.into_response();
    };
    if !(1..=999_999_999).contains(&n) {
        return StatusCode::NOT_FOUND.into_response();
    }
    let res = tokio::task::spawn_blocking(move || -> Result<Option<Vec<u8>>, ()> {
        let c = db::pool_get().map_err(|_| ())?;
        Ok(c.query_row("SELECT data FROM photo WHERE id=?", rusqlite::params![n - 1000], |r| r.get(0))
            .optional()
            .unwrap_or(None))
    })
    .await;
    let Ok(Ok(Some(data))) = res else {
        return if matches!(res, Ok(Err(())) | Err(_)) {
            StatusCode::SERVICE_UNAVAILABLE.into_response()
        } else {
            StatusCode::NOT_FOUND.into_response()
        };
    };
    (
        StatusCode::OK,
        [
            (header::CONTENT_TYPE, HeaderValue::from_static("image/jpeg")),
            (header::X_CONTENT_TYPE_OPTIONS, HeaderValue::from_static("nosniff")),
            (header::CACHE_CONTROL, HeaderValue::from_static("no-store")),
        ],
        data,
    )
        .into_response()
}

async fn health() -> Response {
    json_response(StatusCode::OK, json!({"ok": true, "service": "heji"}))
}

#[tokio::main]
async fn main() {
    if let Err(e) = db::init() {
        eprintln!("数据库初始化失败: {e}");
        std::process::exit(1);
    }

    let origin = std::env::var("HEJI_ORIGIN").unwrap_or_else(|_| "http://127.0.0.1:5173".into());
    let port: u16 = std::env::var("HEJI_PORT")
        .ok()
        .and_then(|v| v.parse().ok())
        .unwrap_or(8765);
    // 本地默认只监听回环；云原生预览需绑定 0.0.0.0。用 HEJI_HOST 覆盖。
    let host = std::env::var("HEJI_HOST").unwrap_or_else(|_| "127.0.0.1".into());
    // 静态目录默认相对工程根；打包部署时可用 HEJI_DIST 指向绝对目录。
    let dist = std::env::var("HEJI_DIST")
        .map(PathBuf::from)
        .unwrap_or_else(|_| PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("..").join("web").join("dist"));

    let state = AppState {
        sessions: Arc::new(Sessions::new()),
        origin: origin.clone(),
    };

    let allow_origin = if origin == "*" {
        HeaderValue::from_static("*")
    } else {
        origin.parse::<HeaderValue>().unwrap_or_else(|_| HeaderValue::from_static("*"))
    };
    let cors = CorsLayer::new()
        .allow_origin(allow_origin)
        .allow_headers([header::CONTENT_TYPE, header::AUTHORIZATION, header::ORIGIN])
        .allow_methods([Method::POST, Method::OPTIONS, Method::GET]);

    let api_router = Router::new()
        .fallback(post(api_handler))
        .with_state(state.clone());

    let app = Router::new()
        .nest("/api", api_router)
        .route("/photo/:id", get(photo_handler))
        .route("/health", get(health))
        .fallback_service(ServeDir::new(dist.clone()).append_index_html_on_directories(true))
        .layer(cors)
        .with_state(state);

    let ip: std::net::IpAddr = host.parse().unwrap_or_else(|_| std::net::IpAddr::from([127, 0, 0, 1]));
    let addr = SocketAddr::from((ip, port));
    println!("禾集后端已启动: http://{addr}  (API /api/{{path}}, 静态目录 {:?})", dist);
    let listener = tokio::net::TcpListener::bind(addr).await.expect("端口绑定失败");
    axum::serve(listener, app).await.expect("服务运行失败");
}
