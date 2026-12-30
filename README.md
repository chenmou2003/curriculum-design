# 禾集 · 农副产品订购系统

一个可运行的全栈课程演示项目：顾客商城与商家后台共用同一套真实 API，覆盖浏览、搜索、收藏、购物车、下单、支付演示、发货、确认收货、评价与商家回复、优惠券、秒杀、拼团、签到、客服会话等完整链路。

品牌统一为「禾集」，视觉采用「人文出版物质感」：象牙米白纸感背景、深墨炭黑文字、朱砂暖红强调色、中文衬线排版、统一 12px 圆角；全站零 emoji，统一使用 Lucide 线性图标（许可证见 `LICENSE-lucide`）。

## 技术栈

| 层 | 技术 |
|---|---|
| 后端 | Rust · Axum · SQLite（rusqlite），PBKDF2-HMAC-SHA256 加盐口令，内存会话 |
| 前端 | Vite · React 18，纯 CSS，程序化 SVG 动画 |
| 移动壳 | Android WebView 壳（Kotlin/Gradle，加载随包前端资源，后端仍为 Rust 服务） |

## 快速开始

环境要求：Rust 1.100+、Node.js 18+。

```bash
# 1. 构建前端（生成 web/dist，由 Rust 后端同源托管）
cd web
npm install
npm run build
cd ..

# 2. 启动后端（监听 127.0.0.1:8765）
cd server-rs
cargo run
```

打开 http://127.0.0.1:8765 访问顾客端，http://127.0.0.1:8765/merchant.html 访问商家后台。

前后端分离热更新开发（可选）：后端 `cargo run` 保持运行，另开终端执行 `cd web && npm run dev`，访问 http://127.0.0.1:5173，Vite 会把 `/api`、`/photo`、`/health` 代理到后端。改动前端后记得重新 `npm run build` 更新同源托管产物。

首次启动时后端自动在 `data/market.db` 建表，并写入 12 种商品、分类与 60 笔虚构历史订单；该数据库文件不入库，重启保留数据，移除后即可恢复初始演示状态。

## 演示账号

| 入口 | 凭据 | 说明 |
|---|---|---|
| 顾客端 | `heji_demo` / `heji2026` | 预置默认收货地址；也可自行注册新账号 |
| 商家后台 | 口令 `heji2026` | 可通过环境变量 `HEJI_PASSWORD` 覆盖 |

以上均为课程演示口令，请勿用于公网部署；如需公开演示，务必通过环境变量更换，并使用虚构收货信息。

## 环境变量

| 变量 | 默认值 | 说明 |
|---|---|---|
| `HEJI_HOST` | `127.0.0.1` | 监听地址；容器/局域网设 `0.0.0.0` |
| `HEJI_PORT` | `8765` | 监听端口 |
| `HEJI_ORIGIN` | `http://127.0.0.1:5173` | CORS 允许来源；同源部署设 `*` 或具体来源 |
| `HEJI_PASSWORD` | `heji2026` | 商家后台演示口令 |
| `HEJI_DB_DIR` | `data/` | SQLite 所在目录（文件名固定 `market.db`） |
| `HEJI_DIST` | `<工程>/web/dist` | 静态前端目录绝对路径 |

## 目录结构

| 路径 | 作用 |
|---|---|
| `server-rs/` | Rust 后端：`main.rs` HTTP 入口与静态托管、`auth.rs` 账号与会话、`service.rs` 业务分发、`db.rs` 建表与种子数据、`error.rs` 统一校验 |
| `web/src/` | React 前端源码：主应用、二级页、广告插屏、动画、样式与 API 封装 |
| `web/public/` | 静态素材：商品图、落地页视频与背景音乐、`lucide.min.js`、`merchant.html`（商家后台） |
| `web/tests/` | Node 原生测试集（交互、生命周期、属性测试） |
| `android-app/` | Android WebView 壳工程，构建说明见 `android-app/README.md` |
| `docs/assets/` | 性能报告与演示截图 |
| `docs/course/` | 课程设计参考与技术文档 |

## 测试

```bash
cd server-rs && cargo test
cd ../web && npm test && npm run build
```

## 说明

- 本仓库不包含编译产物、Node 依赖、Android SDK/Gradle 缓存与本地 SQLite 运行数据，保持轻量可复现。
- 广告插屏规则：右上大关闭按钮为假关闭（跳转落地页视频），左上小关闭按钮为真关闭（进入商品详情）；广告期间循环播放《朋友的酒》，无静音入口。
- 签到奖励与所有交易均为课程演示，不涉及真实资金或提现。
- Lucide 图标库许可见 `LICENSE-lucide`。
