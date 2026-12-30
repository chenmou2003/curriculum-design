# 拼多多后端实现与功能说明（课程设计配套）

> **全量合集**：《拼多多与禾集-完整复现文档.md》已收录本文与另外两份文档的全部正文，并附 REA/JADX 复现操作手册与证据索引，优先查阅该合集。
>
> 配套阅读：《拼多多前端交互技术文档.md》（8.36.0 / ARM32）、《拼多多与禾集-全功能清单与实现说明.md》（174 条路由、34 个接口、50+12 个二级页的逐项功能全集）。本文使用 REA 7.1.0 及其 JADX 引擎对 `拼多多官方_main_main_guanwang_ARM64.apk` 做静态分析，并结合课程设计项目「禾集」中一套可运行的等价后端，说明**后端怎么实现、有哪些功能**。
>
> **范围声明**　仅讨论公开的软件架构、接口契约与业务功能设计思想。不涉及请求签名、风控对抗、加密协议、抓包复放、账号凭据、未授权接口调用等任何不当内容；未启动客户端、未连接任何第三方服务、未模拟真实交易。

## 0　证据边界与目标版本

|项目|静态核实结果|
|---|---|
|包名 / 版本|`com.xunmeng.pinduoduo`，`versionName=8.37.0`，`version_code=83700`，minSdk 21 / targetSdk 34|
|包结构|5 个 DEX（`classes.dex`~`classes5.dex`），64 项 assets，24 个 `arm64-v8a` 原生库，42165 个类|
|归档 SHA-256|`0b069cdd798a3845f3ea9d51cad47349904faa4fffac461ac27d7dc42353780e`|
|与旧文档差异|旧文档基于 ARM32 8.36.0；本包为 ARM64 8.37.0，页面路由与前端交互结论可沿用，版本以 83700 为准|

**关键边界**：APK 是客户端产物，里面**没有**服务端源码、数据库表结构、机房部署或内部微服务拓扑。因此本文严格分两层：

- **已核实（客户端可见的服务端契约）**：请求层类、API 域名、配置/实验/模板下发机制、响应模型与功能域；
- **等价参考实现（禾集后端）**：课程设计自己实现的 Rust + SQLite 后端，可完整展示这类电商后端各模块究竟怎么写；
- **设计推断**：由客户端契约反推的常见后端模式，明确标注，不冒充已证实的线上实现。

## 1　从客户端静态证据看服务端形态

### 1.1　统一请求网关

客户端把全部网络调用收敛在统一 HTTP 框架中，服务端的入口形态可由这些类反推：

|证据类 / 常量|说明|
|---|---|
|`com.aimi.android.common.http.HttpCall`|统一请求对象：Builder 构造、Method、优先级、gzip、公共请求头 `addExtraCommonHeader`、参数 Map、文件下载与 `OnDownloadListener`、回调分发|
|`https://api.pinduoduo.com/api/server/info`|在 `com.aimi.android.common.http.i0` 中核实的主 API 域名与服务端信息路径|
|`com.aimi.android.common.http.policy.ApiRouterBean`|服务端下发路由策略：`apisNoneUidList`、`hostPdduidList`、`hostRewriteList`、`hostWithoutUid`、`schemeRewriteList`、`urlRewriteList`——即域名/协议/路径改写规则可由服务端动态调整|
|`com.aimi.android.common.http.downgrade.NetworkDowngradeConfig`|网络降级配置：按冷/热启动、事件条件、时间差、随机参数匹配请求并降级|
|`com.aimi.android.common.http.intercept.ApiInterceptManager`、`IApiCallEventDispatcher`、`RequestMonitorHelperImpl`|统一拦截、事件分发与耗时监控|
|`com.aimi.android.common.http.freeflow.FreeFlowManager`、`HeraWebPreConnectManager`、`DNSCacheUpdate`|预连接、DNS 缓存、前后台切换时的网络状态维护|
|`com.xunmeng.core.ab.AbTest`|实验/开关中心：`isTrue`、`getJsonValue`、`getStringValue`、`getTag`、`registerKeyChangeListener`，支持按实验键实时变更客户端行为|

**后端对应形态（设计推断）**：一个统一 API 网关承载 `api.pinduoduo.com`，负责路由改写、灰度与降级策略下发、公共参数解析、实验分流与监控埋点；后面是按业务域拆分的接口服务。客户端并非硬编码所有行为，而是大量依赖服务端下发的配置。

### 1.2　服务端下发配置与动态页面

这是该客户端最显著的后端特征——**页面结构与运营内容由服务端下发**：

1. **本地配置兜底 + 远程覆盖**：`assets/raw/homeicon.json`（16 个活动入口及其 `subjects.html` / `spike.html` 等路由）、`assets/badge_tabs_config.json`（角标来源分组）、`assets/elder_badge_tabs_config.json`（长辈版）、`assets/setting_config/setting_service.json`。
2. **Lego 模板与远程容器**：`goods_detail_lego_pages.html`、`uni_popup.html`、`common_float_highlayer.html`、`pdd_address_list_lego.html`、`pdd_home_quick_entrance_pop` 等大量页面由模板名 + 数据渲染；客户端提供 JS/原生桥接动作（如地址列表操作号 0–12、弹窗 CompleteModel 0–6、视频模板动作 10012–10037）。
3. **动态 Bundle / 插件**：`assets/dynamic/index.html` 使用 `${bundle.js}` 占位符；`DexTransitionFragment`、`arch.vita.client.pushpull.V3FetchRequestComp` 负责按需拉取并装载远程模块（视频编辑、钱包安全设置等）。
4. **实验与频控**：开屏广告的 `show_duration`、时间窗 `start_time/end_time`、频次规则 `display_time / period_length` 与展示记录 `key_splash_display_record`；弹窗的 `LOAD_NOW / LOAD_LATER`、返回挽留 `autoDetain`；首页推送的 10 秒曝光间隔。这些规则均来自服务端配置，由客户端执行。

### 1.3　功能域与后端职责对照

下表按客户端可见的响应模型与路由还原服务端功能模块（功能名称均为功能代称）：

|功能域|客户端静态证据|服务端职责（设计推断）|
|---|---|---|
|首页与频道|`HomePageRequestImpl`、`HomeStrategyResponse`、`HomePushResponse`、`badge_tabs_config.json`|首页楼层与频道编排、活动图标配置、角标未读数聚合、推送位频控|
|搜索与筛选|`FilterResponse`、`HotQueryResponse`、`SearchRequestController`、`search_result.html`|热词与提示词、商品/店铺检索、排序与筛选、分页（`page/size/sort/list_id`）、搜索历史|
|商品与详情|`goods.html`、`GoodsSkuServiceImpl`、`CombineGroupResponse`、`sku_choose_store_view.html`、`goods_comments.html`|商品资料、SKU 规格与库存、价格、拼团列表与参团校验、门店/自提点、评价聚合|
|交易与结算|`order_checkout.html`、`OrderDetailLegoParamProvider`、`orders.html?type=0..5`、`order.html?order_sn=`|购物车、地址簿、优惠与运费、下单幂等、库存扣减、订单状态机、拆单/合单、订单搜索|
|支付与钱包|`DDPayResultFragment`、`PaySettingFragment`、`transac_wallet*.html`、`wallet_passwd.html`|支付方式路由、预支付单与结果回调、钱包账户、银行卡与支付设置、协议与限额|
|物流与售后|`goods_express.html`、`complaint_list.html`、`unique_logistic_chat.html`|运单与轨迹查询、发货信息、退款/售后工单、物流会话|
|评价与内容|`OrderCommentFragment`、`CommentPictureListBrowseFragment`、`comment_video_edit.html`|评价发布与追评、图片/视频上传、规格筛选、商家回复、评价计数|
|营销与广告|`AdLogoStyle`、`NewArrivalAdapter.track`、`PopupManager`、`splash.a`、`RedPacketDialogImpl`|广告素材与落地链接、曝光/点击埋点、开屏与浮层投放频控、负反馈原因提交、活动与红包配置|
|消息与客服|`ChatInfoListRequest`、`LegoRequestResponseV2`、`chat_msg_card.html`、`mall_chat.html`|会话列表与未读、商家/官方/物流会话、消息盒子与通知设置、智能客服 SOP|
|社交与直播|`lianmai.json`、`LiveTabHighLayerBridge`、`MooreBaseFragment.zj`、`moments_*.html`|直播间与连麦/PK、短视频 feed 与广告字段、动态与好友关系、红包互动|
|账号与基础|`login.html`、`addresses.html`、`pdd_network_diagnose.html`、`AccountFragment`|注册登录与会话、账号切换、地址增删改查与默认地址、消息订阅、网络诊断|

### 1.4　客户端可核实的埋点与反馈闭环

从前文文档第 4、5 节可确认服务端需要承接两类回流数据：

- **曝光/点击事件**：`GENERAL_IMPR` / `GENERAL_IMPR_AD`、`SEARCH_GOODS_CLICK` / `SEARCH_GOODS_CLICK_AD`、`campaign_popup_impr`、`enter_btn`、`close_btn`、开屏 95244/95249 等，携带 `goods_id`、`idx`、`list_id`、`ad`、`p_rec`、`p_search`、`page_el_sn`；
- **负反馈事件**：提交商品 ID、来源、原因类型与图片上下文；响应可返回 `show_highlayer` 指定下一层弹层，或返回提示文案。

这说明后端除了业务库，还必须有**配置中心、实验平台、素材/模板服务、埋点收集与频控计数存储**。至此，静态证据能讲清楚的后端边界已经完整；服务端具体实现须看我们自己的可运行工程。

## 2　可运行的等价后端实现：禾集（Rust / Axum + SQLite）

课程设计项目「禾集」实现了上述电商后端的核心链路，代码位于 `禾集/server-rs/src/`（约 120 KB Rust），前端产物由后端同端口托管。所有内容均为本项目自有代码，可直接阅读验证。

### 2.1　请求链路与并发模型

- **单端口部署**：Axum 监听一个端口（本地 8765 / 云端 8686），`/api/{path}` 提供 JSON 接口，`/photo/{id}` 返回上传图片，`/health` 探活，其余路径由 `ServeDir` 托管 `web/dist`。同源避免跨域预检。
- **统一入口**：`main.rs::api_handler` 校验 Origin → 解析路径 → 按接口限流请求体（普通 64 KB、`save`/`upload` 2.9 MB、`state-set` 256 KB）→ 解析会话令牌 → 权限分档 → `service::dispatch`。
- **CPU/IO 隔离**：`PBKDF2 60 万轮`与同步 `rusqlite` 调用全部放进 `tokio::task::spawn_blocking`，避免并发登录占满 Tokio 调度线程拖慢读接口。
- **读写分流**：`service.rs::can_run_read_only` 判定只读接口直接查询，不加事务锁；写操作先取 `DB_TX_LOCK` 再 `BEGIN IMMEDIATE`，成功提交、失败回滚。
- **连接池与 WAL**：按数据库路径分桶的连接池（空闲上限 16），连接统一配置 `journal_mode=WAL`、`synchronous=NORMAL`、`temp_store=MEMORY`、`cache_size=-8000`，`busy_timeout=8s`。

### 2.2　数据模型（11 张表）

|表|作用与关键约束|
|---|---|
|`product`|商品目录：名称、分类、产地、规格、价格（分）、库存、图片号、上下架、`version` 乐观锁|
|`category`|分类，名称 `COLLATE NOCASE` 唯一|
|`account`|顾客账号：PBKDF2 盐/摘要/轮数、昵称、手机、邮箱、启停、`revision`|
|`address_book`|地址簿，部分唯一索引 `one_default` 保证每账号最多一个默认地址|
|`cart` / `favorite`|购物车（`qty` 1–999）与收藏，主键均为 `(owner,pid)`|
|`orders`|订单主表：收件信息、状态、总额、幂等键 `(owner,request)` 唯一|
|`item`|订单行项目：名称、分类、规格、单价、数量**快照**，商品改价后历史订单不变|
|`review`|评价与商家回复，`(oid,pid)` 唯一，评分 1–5|
|`app_state`|通用状态层：`scope` 主键、JSON `data`、`version` 乐观锁|
|`photo`|商家上传图片 BLOB，按 `1000+id` 映射访问|

### 2.3　鉴权与权限

- 顾客密码用 `PBKDF2-HMAC-SHA256`、16 字节随机盐、60 万轮派生，比较使用常量时间；注册不接受角色字段，不能自行注册成商家。
- 会话为 256 位随机数 URL 安全 Base64，仅存服务端内存，有效期 2 小时；改密或停用账号递增 `revision`，旧令牌立即失效。
- 商家登录用独立口令（默认 `heji2026`，可由 `HEJI_PASSWORD` 覆盖），返回 `admin` 身份。
- 接口分档：匿名可读（目录、商品评价、`state-get`）、顾客专用 13 个、商家专用 12 个、以及按身份可写的 `state-set`；权限集合在 `main.rs` 与 `service.rs` 双处定义并由测试断言一致。

### 2.4　34 个接口按功能分组（含 4 个认证接口）

|分组|接口|
|---|---|
|认证（4）|`login`、`register`、`admin-login`、`logout`|
|目录与商品（7）|`catalog`、`products`、`categories`、`category-save`、`category-delete`、`save`、`upload`|
|顾客交易与资料（13）|`cart`、`favorite`、`personal`、`profile`、`profile-save`、`password`、`address-save`、`address-default`、`address-delete`、`place`、`orders`、`review`、`sign-in`|
|评价与商家回复（4）|`product-reviews`、`reviews`、`reply`、`transition`|
|商家运营（4）|`all`、`users`、`user-status`、`stats`|
|通用状态层（2）|`state-get`、`state-set`|

### 2.5　关键业务机制（后端"怎么实现"的核心）

1. **下单事务与幂等**（`service.rs::place`）
   - `(owner, request)` 唯一键防重复提交；先查已有订单直接返回订单号。
   - 地址簿 `address_version` 乐观锁校验，防止结算时地址已改。
   - 逐项校验商品上架、前端传价与数据库现价一致、`UPDATE product SET stock=stock-? WHERE stock>=?` 条件扣库存，任一项失败整单回滚。
   - 写入 `item` 价格/名称快照，计算总额，仅删除本次下单商品（支持商详 `direct=true` 立即购买不清空购物车）。
2. **订单状态机**（`service.rs::transition`）
   - `待发货` → 顾客可 `已取消`、商家可 `已取消` 或 `配送中`；`配送中` → `已完成`；其余跃迁拒绝。
   - 取消时按 `item` 快照返还库存；`auto_confirm` 在订单/统计入口惰性触发超时自动确认收货。
3. **通用持久化状态层**（`app_state`）
   - `scope` 分为 `user:<id>`（顾客私有）、`merchant`（匿名可读的商家状态）、`all-users`（仅商家聚合读）。
   - `state-set` 带 `version` 乐观锁，`version=0` 走 `INSERT ... ON CONFLICT DO NOTHING` 首次创建，避免覆盖。
   - 签到、优惠券、足迹、设置、广告频控等按需扩展，不必为每个营销功能建表。
4. **评价与商家回复**：`review` 仅允许评价本人「已完成」订单中的商品，`INSERT OR IGNORE` 防重复；`reply` 由商家写入回复与时间。
5. **图片上传**：`upload` 接受 Base64，校验 JPEG 魔数 `FFD8FF` 与结尾 `FFD9`、100 B–2 MB，存 BLOB 后返回 `1000+id`；`photo_handler` 返回 `image/jpeg` 并带 `X-Content-Type-Options: nosniff`、`Cache-Control: no-store`。
6. **统计报表**：`report(days)` 仅允许 7 或 30 天，按已完成订单统计日销售额、分类占比与 Top 5 商品。
7. **参数与输入校验**：统一的 `string` / `number` 范围校验、手机号 11 位数字校验、分类删除前检查是否仍有商品引用、改分类时同步更新商品并递增版本号。

### 2.6　与拼多多功能域的对应

|拼多多功能域|禾集实现|
|---|---|
|首页 / 分类 / 商品详情 / 搜索|`catalog`、`products`、`categories` 与前端频道、商品卡、详情、搜索联动|
|购物车 / 收藏 / 地址簿|`personal` 聚合返回，`cart` / `favorite` / `address-*` 增量更新|
|结算 / 下单 / 订单状态 / 评价|`place`、`transition`、`orders`、`review`、`reply`、`auto_confirm`|
|商家后台 / 商品与分类管理 / 数据看板|`save`、`upload`、`categories`、`all`、`users`、`stats`|
|营销与广告频控 / 签到 / 优惠券|`sign-in`、`state-get`/`state-set`（`merchant` 与 `user:*` 作用域）|
|登录与账号管理|`auth.rs` 全套：注册、登录、改密、停用、会话失效|

## 3　不能从安装包确认的部分

- 服务端源码、数据库 Schema、真实部署架构与微服务拆分；
- 线上广告投放规则（每隔几条视频出现、首次跳过秒数、按人群出价与排序）；
- 远程 Lego 模板与动态插件的实际脚本、按钮文案与最终落地内容；
- 真实账号可见的活动楼层、弹层频次、成交与到账结果。

以上属于服务端与运行态数据，静态分析客户端无法给出可信结论，本说明也不作臆测。

## 4　复现与证据指针

- REA 7.1.0：`/Users/Zhuanz/Downloads/skill/.rea-local/bin/rea`，归档清单证据 `inspect-artifact`（4464 个归档节点 / 5 个 DEX / 24 个 arm64 库）。
- JADX headless MCP（REA 所用同一引擎）：`/Users/Zhuanz/Downloads/skill/.rea-local/engines/jadx.jar`，用于 `get_app_info`、`search_classes_by_keyword`、`get_class_summary`、`get_class_source`。
- 本环境 `ps` 被系统策略禁用，REA 的进程托管式 JADX Provider 无法启动子进程；因此归档级证据由 REA 直接产出，代码级证据通过 REA 配套 JADX 引擎静态读取，结论口径与 REA 一致，且不涉及任何运行时执行。
- 禾集后端源码：`禾集/server-rs/src/main.rs`（路由与权限）、`db.rs`（建表与连接池）、`auth.rs`（会话与密码）、`service.rs`（业务与事务）；既有实测报告见 `禾集/docs/禾集-性能分析与功能说明.docx`。
