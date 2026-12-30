# 拼多多与禾集 · 全功能清单与实现说明（课程设计配套）

> 配套文档：《拼多多前端交互技术文档.md》（8.36.0 / ARM32 交互详述）、《拼多多后端实现与功能说明.md》（8.37.0 / ARM64 静态核查与后端架构）。
>
> 本文回答一个问题：**这套电商系统到底有哪些功能，每一项是怎么实现的**。分三层给出完整清单：
> 1. 拼多多客户端的**全部功能**（基于 REA 7.1.0 + JADX 静态核查，174 条前台路由、16 个内置活动入口、全部交互分支）；
> 2. 课程设计「禾集」**可运行后端**的全部功能（34 个 API、11 张表、通用状态层全部业务字段、并发与一致性机制）；
> 3. 课程设计「禾集」**顾客端与商家端**的全部功能（5 个一级 tab、50 个二级页、广告/街机/直播/视频/商家后台 12 个二级页）。
>
> **范围声明**　仅讨论公开的软件架构、页面功能、接口契约与业务实现思路。不涉及请求签名、风控对抗、加密协议、抓包复放、账号凭据或未授权接口调用；分析全程未运行客户端、未连接第三方服务、未模拟真实交易。

---

## 0　证据边界与数量总览

|对象|静态/源码核实结果|
|---|---|
|拼多多 ARM64 包|`com.xunmeng.pinduoduo`，`versionName=8.37.0`，`version_code=83700`，minSdk 21 / targetSdk 34；5 个 DEX（classes.dex~classes5.dex）、64 项 assets、24 个 arm64 原生库、42165 个类|
|客户端路由|AptHub 注册 178 条字面 URL，其中**174 条前台业务页**（略去 4 条内部调试）；另有 web / third_party_web / pdd_lego_v8_container 三个通用容器按动态参数装载|
|内置活动入口|`assets/raw/homeicon.json` 共 **16 个**|
|禾集后端|Rust（Axum 0.7 + SQLite）单端口，**11 张表、34 个接口**，前端 `web/dist` 同源托管|
|禾集顾客端|5 个一级 tab、**50 个二级页**、4 款街机小游戏、16 种程序化 SVG 场景 + 6048 种题材组合|
|禾集商家端|4 个一级 tab、**12 个二级页**，与顾客端共享同一后端与状态|
|关键边界|APK 是客户端产物，**不含服务端源码与数据库**；拼多多侧功能按「已核实证据」列出，服务端职责标注为「设计推断」；禾集侧全部为可阅读、可运行的自有代码|

---

# 第一部分　拼多多客户端全功能清单

## 1　主导航、角标与首页

### 1.1　底部导航与未读提示（已核实）

`HomeDataUtil.getDefaultTabs` 构造 5 个默认底部项；`assets/badge_tabs_config.json` 与 `elder_badge_tabs_config.json` 定义提示来源。**角标分组编号与底部位置不是同一张表**。

|默认位置|按钮|目标路由|角标来源|
|---|---|---|---|
|1|首页|`index.html`|动态计数 `badge_timeline`、红点 `dot_timeline`|
|2（构建条件真）|关注|`psnl_mall_collection.html?from_home_page=2&nav_title=关注`|收藏红点 `dot_favorite`|
|2（构建条件假）|直播入口|`pdd_live_tab_list.html?page_from=500001`|—|
|3|分类|`classification.html`（分类内容注册为 `catgoods.html`）|分类配置组 2 / 底部组参数 5|
|4|消息|`chat_list.html`|问诊、消息盒子、账号消息盒子、店铺消息、直播达人消息|
|5|个人中心|`personal.html`|评论计数 `badge_comment`|

长辈版仅给消息组配置店铺消息计数。还有 `HOME_PAGE_SWITCH_TAG` 事件可请求主页切换到 `recommended.html`，但不能据此把它插入默认五项。

### 1.2　首页可操作项（布局与事件分离核实）

|区域/按钮|功能与分支|
|---|---|
|顶部搜索框|点击文本区进入公共搜索层，携带热词响应 `hot_query_response`、用户标签 `opt_user_tags` 与来源 `index`；另有 `ad_source_params` 记录首页进入来源|
|相机热区|与相机图标共用入口，记录 294115 后交给图片搜索入口；1000 ms 防连点|
|语音按钮|`VoicePanelFragment.show`，记录 10345081；点按本身不提交关键词|
|快捷入口|`QuickEntrance` 按自身 `url` 跳转，记录展示索引与数组索引；有点击态图片时 500 ms 后刷新|
|折叠入口|`QuickEntranceCollapse` 加载 `pdd_home_quick_entrance_pop` 浮层（500 ms 加载提示），不再执行普通图标跳转|
|频道标签|`HomeFragment.onCreate` 设置监听，注册 `key_home_jump_category_page`、`login_status_changed` 事件；支持外部入口指定首页分类|
|双列推荐流|`DefaultHomeFragmentDouble` 双列商品卡；上拉加载更多先检查 `hasMorePage` 与阻止加载标志|
|回顶按钮|平滑滚动到顶部，记录 7756018；刷新开关打开时另行以来源 29 调度刷新|
|系统返回|父类优先，可关闭自动刷新后直接返回；否则由当前频道决定是否消费|

### 1.3　内置活动入口全表（`assets/raw/homeicon.json`，16 项）

|序|标题|id / group|style|点击目标|
|---|---|---|---|---|
|1|限时秒杀|36 / 1|2|`spike.html`|
|2|每日清仓|77 / 2|0|`subjects.html?subjects_id=14`|
|3|名品折扣|38 / 3|1|`subjects.html?subjects_id=21`|
|4|天天领现金|39 / 4|0|`mkt_lucky_bag736.html`|
|5|9块9特卖|42 / 7|0|`subjects.html?subjects_id=12`|
|6|助力享免单|40 / 5|0|`mkt_assist_free.html?cid=assist_icon_new`|
|7|天天半价购|79 / 49|0|`mhf_half_list.html`|
|8|1分抽大奖|30 / 26|0|`vns_goods_list.html`|
|9|充值中心|72 / 11|0|`deposit.html`|
|10|爱逛街|16 / 6|0|`subjects.html?subjects_id=15`|
|11|现金签到|74 / 8|0|`mkt_daily999.html`|
|12|食品超市|44 / 9|0|`subjects.html?subjects_id=17`|
|13|砍价免费拿|45 / 10|1|`mkt_bargain_list1.html`|
|14|时尚穿搭|48 / 13|0|`subjects.html?subjects_id=22`|
|15|海淘|49 / 14|0|`haitao.html`|
|16|帮帮免费团|28 / 41|0|`help_free_group.html`|

> 活动入口 ≠ 付费广告；仅凭 `style` 或 `log_sn` 不能认定为广告。

---

## 2　搜索、分类与商品详情

### 2.1　搜索输入与结果

- **输入层** `search_view.html`：提示词展示、标签云 `SearchTagCloudLayout`、候选词点击、商品/店铺范围切换（1592，默认 `goods`，允许时追加 `mall`）、删除输入（清空输入与清空历史是独立路径）、返回（163a）。
- **提交参数**：`search_key` 目标词，`search_met` 提交方式（手输 / 候选 / `voice` 语音 / `shade`），公共层可见 `source=10698`、`options=65535`、`q_search`、`query_zh`；结果控制器另有 `q`、`list_id`、`sort`、`page`、`size`、`flip`（代码中出现 20，不能推断所有场景固定每页 20 条）。
- **语音提交** `VoicePanelFragment.a`：识别词作为 `search_key`、`search_met=voice` 进入 `search_result.html`。
- **筛选面板** `SearchInnerFilterPanel` / `SearchResultBarView` / `SearchInnerFilterPanel` 双滚动容器：具体筛选项由数据与监听器动态决定。
- **订单内搜索** `transac_orders_search_results.html`：进入编辑态、关键词空值提示、历史词回填并立即提交、单条删除、回顶。

### 2.2　拍照搜图

- 拍摄 `search_image_capture.html` / 自动搜图 `pdd_auto_image_search_page.html`：两处 `CaptureSurfaceView` 不同时开启；快门、相册抽屉 `AlbumBottomSheet`（分组 1/2 切换）、结果回顶（中间点第 12 项再平滑到第 0 项）。
- 结果 `dp_search_result.html` / `sjs_search_img.html`：原图、识别区域与结果列表联动。

### 2.3　分类页与分类商品

- `classification.html` → `catgoods.html`：`r/wy.xml` 含 `CustomViewPager` + 40 dp 标签栏 + 操作区 + 错误态；展开/收起面板、选中标签、关闭、操作区转交 `sp0.f.d`。
- 分类商品回顶（0969）：直接定位第 0 项并隐藏回顶控件，无首页的来源 29 刷新步骤。

### 2.4　商品详情与 SKU

|区域/按钮|功能|
|---|---|
|主媒体区|主图/动态照片 `GoodsBannerLivePhotoView`、大图浏览 `goods_photo_browse.html`、图上优惠券提示 `GoodsGalleryCouponView`；图集支持拖动翻页、长按要求Activity、更多菜单|
|商品信息区|名称 `GoodsNameView`、卖点列表 `GoodsSellPointListView`、评价条目 `GoodsCommentItemView`、评价列表 `goods_comments.html`|
|底部导航|店铺（按 `mallShowType` / `pddRoute` / `mallId` 跳转）、收藏（防连点后调用 `g`）、客服（记录 99813，携带商品与店铺资料交 `q3.e`）|
|拼团区|`group_list_popup` 拼团列表与 `join_group_popup` 参团确认，共用 `goods_detail_lego_pages.html` 按 `pageName` 区分；**打开参团弹层不等于参团成功**|
|规格选择|`GoodsSkuServiceImpl` 读取 `goods_id`、`sku_id`、`isSingle`、`group_id`；`show_sku_selector=1` 进详情直接弹规格层；构造 `order_checkout.html` 带 `source_channel`、`group_order_id`、`group_type`|
|数量编辑|`GoodsNumberLayoutN`：减号/加号、上下限校正 `onMinusBanned`/`onPlusBanned`、输入框与只读文字分离；库存上限由商品决定，不写死|
|辅助弹层|`more_pop`、`gallery_more_pop`、收藏后开启通知 `fav_remind_open_notification_pop`、结算说明层 `checkout_web_dialog.html`（70% 屏高、300 ms 淡出位移）|
|系统返回|长视频管理器 → 页面内部组件 → 特定条件下 300 ms 下移容器 → 发送退出商详消息|

### 2.5　店铺、关注与收藏

- 店铺首页 `mall_page.html`：吸顶标签 `StickyTabLayout`、下拉刷新、头部轮播、合单区 `MallCombinedOrderView`、回顶、分享、店铺内搜索（`mall_search_result.html` / `mall_new_search_result.html`，带 `mall_id`、`coupons`、`isMemberCoupon`）、店铺评价 `mall_comment.html`、店铺分类 `comm_mall_cate_view.html`、种草页 `plant_grass_page.html`。
- 关注与上新 `psnl_mall_collection.html`：底部入口 `from_home_page=2` 与个人中心入口 `from_self_center=1` 共用落地页；上新回顶、上新媒体浏览 `fav_arr_media_browser_fragment.html`；上新商品卡广告判定 `qw2.c.a(IAd)`。
- 商品收藏 `transac_batch_list.html`：列表、批量操作、返回时按内部子页状态逐级消费。

---

## 3　交易、订单、物流、售后与评价

### 3.1　结算、地址与支付

- 结算页 `order_checkout.html`：核对商品与规格、地址选择 `addresses.html`（`AddressLegoFragment`，动态 Lego 表单；返回携带 `selected_address_id`、`address`、`select_address`，**选择地址 ≠ 改默认地址**）、优惠与运费、支付方式；结算说明弹层 `checkout_web_dialog.html`。
- 支付落地 `DDPayResultFragment`；聊天合单支付 `pdd_chat_combined_payment_v2.html`；聊天红包支付 `pdd_chat_hong_bao_pay.html`。
- **钱包全套页面（已核实 19 条路由）**：钱包首页 `transac_wallet.html`、银行卡列表 `transac_wallet_cards.html`、支付设置 `transac_wallet_settings.html`、充值 `transac_wallet_recharge.html`、支付落地 `wallet_pay_landing.html`、钱包密码 `wallet_passwd.html`、选卡 `wallet_select_card.html`、身份证上传 `transac_wallet_idcard_upload.html`、钱包图片浏览 `wallet_photo_browser.html`、提现结果 `transac_wallet_withdraw_result.html`、手势锁 `transac_wallet_pattern_lock.html`、安全设置 `transac_wallet_safety_setting.html`、手势锁设置 `transac_wallet_pattern_lock_settings.html`、重设密码方式 `transac_wallet_reset_pwd_choose.html`、分期选卡 `wallet_select_installment_card.html`、金额隐私 `transac_wallet_money_privacy.html`、数字证书 `transac_wallet_digital_cert.html`、银行卡 OCR 拍摄 `transac_wallet_ocr_camera.html` 与识别结果 `transac_wallet_ocr_result.html`。

### 3.2　个人中心与订单回访（已核实）

|个人中心按钮|目标|元素编号|
|---|---|---|
|全部订单 / 待付款 / 待拼单 / 待发货 / 待收货 / 待评价|`orders.html?type=0/1/5/2/3/4&comment_tab=1&combine_orders=1&main_orders=1`|99994 / 99999 / 99998 / 99997 / 99996 / 99995|
|优惠券|`coupons.html?ts={ts}`|99992|
|商品收藏|`transac_batch_list.html?favorite_type=0&ts={ts}`|99991|
|店铺收藏|`psnl_mall_collection.html?from_self_center=1`|94926|
|足迹|`footprint.html?ts={ts}`|99989|
|售后|`complaint_list.html?ts={ts}`|99990|
|收货地址|`addresses.html`|99985|
|客服|`self_service.html`|99982|
|设置|`setting.html`|99984|

未登录时先保存原目标，以请求码 1000 打开 `login.html?login_scene={场景}`，正常路径追加 `needs_login=1`。

### 3.3　订单列表、订单详情、物流与售后

- 订单列表 `orders.html`：`type=0..5` 状态分页、订单内搜索、评分选择 `OrderScoreSelectView`、快捷操作（未核实屏幕文字的两个布尔状态切换 f/g）。
- 订单详情 `order.html?order_sn={订单号}`；合并订单 `transac_combine_order.html?parent_order_sn={父订单号}`；订单详情远程模板 `OrderDetailLegoParamProvider` 提供界面参数。
- 物流详情 `goods_express.html?tracking_number={运单号}`（拼 `shipping_id`、`order_sn`、`goods_id`、`thumb_url`、`hide_address`）：`ExpressMapFragmentWithWeb` 上滑面板与地图，返回先发 `express_back_message` 再处理浮层；物流会话 `unique_logistic_chat.html`。
- 售后 `complaint_list.html`：退款消息卡的两个互斥操作；工单会话 `official_ticket_chat.html`。

### 3.4　评价全链路

|功能|路由 / 类|
|---|---|
|发表评价|`comments.html`（`OrderCommentFragment`）、评分选择|
|追加评价|`additional_comments.html`（`OrderAdditionalCommentFragment`）|
|商品评价列表|`goods_comments.html`（`CommentListFragment`）、筛选与单图浏览 `goods_comment_picture_list.html`、新版浏览 `goods_comment_browse_new.html`、高清媒体浏览 `pxq_hq_review_goods_media_browser.html`|
|评价拍摄|`pdd_comment_camera.html` 及 v2/v3/v4、相册浏览 `pdd_comment_camera_album_browser.html`、选图 `comm_pictures.html`|
|评价视频编辑|`comment_video_edit.html`：滤镜/美化（0）、裁剪（3）、贴纸（2）、音乐（先隐藏工具栏）；返回记录 `video_edit_back_btn_click`|
|评价视频播放|`pdd_comment_video_play.html`；媒体浏览 `comment_media_browse.html`、`video_container_common.html`、`pxq_media_browser.html` 与长辈简版|
|店铺评价|`mall_comment.html`、`mall_comment_browse.html`|

---

## 4　广告与营销组件的全部交互分支

### 4.1　广告识别与商品卡广告

- 判定 `qw2.c.a(IAd)`：对象为空、`getAd()` 为 null 或 JSON null → 非广告；其余为广告（空 JSON 对象也通过）。另有 `entity.Goods.hasAd` 接受 `trackInfo` 中的 `ad`，与点击判据**不能互换**。
- 标识外观 `AdLogoStyle` / `AdTextStyle`：背景色、高度、边距、左上圆角、字号、粗体、内边距；重新绑定时先隐藏旧标签；角标 `cornerIcon` 有效时优先角标；右下角 6 dp 字体 / 14 dp 高的 TextView。
- 曝光/点击事件（关注店铺上新卡 `NewArrivalAdapter.track`）：普通 `GENERAL_IMPR` / `SEARCH_GOODS_CLICK`，广告 `GENERAL_IMPR_AD` / `SEARCH_GOODS_CLICK_AD`，携带 `page_el_sn=1935868`、`goods_id`、`idx`、`list_id`、`ad`、`p_rec`、`p_search`。
- 点击分支（4 种有效组合 + 1 种提前返回）：必须有整数位置与商品 ID；`link_url` 非空优先按链接打开（追加 `page_from=23`），为空则兜底打开商品详情。

### 4.2　商品负反馈菜单

- 覆盖层 `r/A7.xml` / `r/vp.xml` + `xc.c.Y1` / `ld.b.c`：按卡片实测尺寸减去两倍边距覆盖在单卡内部，500 ms 背景横纵缩放（0→2）；选项由商品原因、图片原因、品类原因与「找相似」动态组成。
- 实验 `ab_ui_component_dislike_auto_close_7950 > 0` 才自动收起；普通菜单选带链接项时补 `goods_id` 后路由跳转，无链接项按原因类型提交；搜索菜单 `-1000` 走本地动作，其他类型经 `rg0.c.x2` 记录 6099553 后校验登录与上下文。
- **关闭范围**：`r2` 只移除覆盖层，是否删除单卡或持久屏蔽取决于列表接收方与线上策略。

### 4.3　促销浮标、倒计时浮窗与弹窗

|组件|定位 / 触发|点击与关闭|
|---|---|---|
|首页 / 个人中心促销浮标|`PromotionFloatingViewTemplate`；首页 `show_start_time ≤ 当前时间 < show_end_time` 且 `image_url` 非空；模型更新可刷新或清理|点击记录 `PROMOTION_OVERFLOW_CLICK` 99680 并转交 `ForwardModel`；主体点击与手动 `realDismiss` 分离|
|倒计时浮窗|`CommonCountDownFloatHighLayerFragment`；`quadrant` 1/2/3/4 分别对应右上/左上/左下/右下，默认偏移 10 dp / 144 dp；1000 ms 间隔更新|主图点击转 `ForwardModel`；关闭区 `CompleteModel(5)`；到期 `CompleteModel(0)`；图片加载失败 `dismissWithError(630600)`|
|首页弹窗筛选|`app_home.pupup.a.b` 按 `filterList`、`showTabIds`、`showIds`、当前频道 `tabId`、`id`/`ALL` 返回 `LOAD_NOW` 或 `LOAD_LATER`；`PopupManager.checkPopupAndShow` 逐项筛选|系统返回按 `displayType`、加载保护时间 `disableBackTimeWhenLoading`、`autoDetain` 返回挽留决定消费或 `dismiss(-3)`|
|直接跳转层|`direct_jump_highlayer.html`：模型解析后立即以完成码 3 + URL 交回宿主|无需点主图|
|红包弹层|`RedPacketDialogImpl` 透明全屏可取消窗口，帧动画与 1000 ms 时间记录；`RedPacketReceiveFragment` 转账红包领取|反编译存在残留 `throw null`，不能把残留实现视为必弹或自动领奖|

### 4.4　开屏广告完整路径

1. **展示前置检查**：启动场景记 1/2 → `splash.a.o/u` 查展示记录与缓存 → 遍历 `splash_list` 匹配 `start_time ≤ now < end_time` → 1000 ms 超时等待响应并比对 `valid_splash_id` → 校验 `show_duration > 0`、`resource_url`、主图/按钮图可取得 → `show_rule` 与场景按位与 > 0 → `jo2.a.d` 调 `s0` 写展示记录并启动倒计时。
2. **频次规则**：无配置时按 `splash_last_shown_time_long` 同日不展示；有 `display_time`/`period_length` 时拆分 `key_splash_display_record`，按**自然日差**统计窗口内次数严格小于 `display_time`；展示被接受后即记录，跳过不撤销。
3. **热区与事件**：主图 0d65、按钮图 0c09（220×60 dp，全屏优化时 45 dp 高）、跳过 1db0（60×30 dp，右下）。曝光 `GENERAL_IMPR 95249` + 页面 10288 PV；主图/按钮点击 `GENERAL_CLICK 95249` + `from_splash=true`；手动跳过 `GENERAL_CLICK 95244`；自然到期 `J0(0,配置)`；素材超时 `splash_time_out` / 95243 / `J0(4)`。
4. **跳过后去向**：仅当 `forwardType=1`、`forward_url` 非空且实验 `exp_support_jump_url_any_case_7679` 开启才打开配置目标；否则走 `Th(0)` 常规启动分流——**跳过后不一定回首页**。

### 4.5　埋点与配置下发

- 事件：`GENERAL_IMPR`/`GENERAL_IMPR_AD`、`SEARCH_GOODS_CLICK`/`_AD`、`campaign_popup_impr`、`enter_btn`、`close_btn`、`PROMOTION_OVERFLOW_CLICK`、开屏 95244/95249 等，携带 `goods_id`、`idx`、`list_id`、`ad`、`p_rec`、`p_search`、`page_el_sn`。
- 频控与配置：`homeicon.json`、`badge_tabs_config.json`、`elder_badge_tabs_config.json`、`setting_service.json`、`homeicon` 与 Lego 模板（`uni_popup`、`goods_detail_lego_pages`、`pdd_address_list_lego` 操作号 0–12、弹窗 `CompleteModel` 0–6、视频模板动作 10012–10037）、`AbTest` 实验开关。

---

## 5　消息、客服与社交

### 5.1　消息与客服（20+ 条路由）

- 消息列表 `chat_list.html` → 会话详情 `chat_detail.html`；官方会话 `official_chat.html`、店铺会话 `mall_chat.html`、权益客服 `premium_rights_agent_chat.html`、物流会话 `unique_logistic_chat.html`、工单会话 `official_ticket_chat.html`、买菜聊天 `chat_detail_ddmc.html`、达人聊天 `pdd_chat_live_expert.html`、集运会话 `consolidation_chat.html`、动态聊天 `moments_chat.html`。
- 输入与媒体：`ChatBottomContainer` 分页输入区、语音面板按下查网络与录音授权、松开调用 `Z`（**松开本身不证明消息已发送**）、图片快捷项追加/插头部/移除、消息放大 `pdd_chat_message_zoom_in.html`、表情详情 `pdd_chat_gif_detail.html`、聊天大图 `chat_big_image_preview.html`、会话地图 `chat_nav_map.html`、消息菜单弹层 `message_box_menu_alert.html`、聊天动态模板 `chat_lego_template.html`。
- 设置与通知：`mall_chat_setting.html`、`pdd_chat_setting.html`、`chat_msg_card.html` 消息盒子、`notification_box_setting.html`、`notification_box_notify_setting.html`、`messages_settings.html`；返回优先退出多选，再退出输入面板。

### 5.2　好友、动态与红包

- **好友体系**：`my_friends.html`、`friends_search.html`、`friends_requests.html`（好友申请）、`friends_conatct_list.html`（通讯录）、`friends_contact_search.html`、`friends_self_intro_pop.html`（自我介绍）、`timeline_user_profile.html`（动态个人页）、`my_qr_code.html`（个人二维码）、`qr_scan.html`（扫码：权限检查、图片识别）、`pdd_social_add_friends_share_guide.html`、`pdd_moment_star_friend_guide_popup.html` 与 `pdd_moment_star_friend_manage_guide_popup.html`（星标好友引导与管理）。
- **动态**：`timeline.html`、动态详情 `timeline_detail_launch.html` / `pdd_moments_detail_v2_popup.html` / `pdd_moments_detail_popup.html`、互动通知 `timeline_notification.html`、评论选商品 `timeline_comments_goods_selected.html`、评论搜商品 `timeline_moments_goods_search.html`、选择好友 `timeline_friends_selection.html`、好友提醒 `pdd_moments_remind_friend_detail.html`、群排行 `pdd_moments_group_ranks_page.html`、推荐历史 `pdd_moments_rec_history.html`、好友详情弹层 `pdd_moments_list_friend_detail_popup.html`。
- **发布与媒体**：`pdd_moments_social_capture.html` 拍摄、`pdd_moments_video_preview.html` 预览、`timeline_send_moments_panel_popup.html` 发布面板（视频/图文分流）、`pdd_moments_image_picker.html` 选择器、`pdd_pisces_preview.html` 预览、`pxq_media_browser.html` / `pxq_easy_mode_media_browser.html` 浏览、`timeline_friends_selector_container_popup.html` 好友选择浮层。
- **红包**：`moments_send_red_packet.html` 发红包、`moments_red_packet_chat_detail.html` 红包详情、`moment_chat_red_packet_mask_popup.html` 遮罩、`pdd_transfer_red_packet_receive.html` 领取转账红包、`timeline_interaction_red_envelope.html` 互动红包、`pxq_red_envelope_container.html` 红包容器、`follow_buy_red_packet_detail.html` 跟买红包详情。

---

## 6　直播、短视频与内容发布

- **直播入口与房间**：`pdd_live_tab_list.html` 直播标签、`live_room.html` / `single_live_room.html` 直播间、`pdd_live_lego_bottom_sheet.html` 底部面板、`live_publish_end.html` 直播结束、`live_room.html` 跳同一直播间可能被路由拦截不新开页；远程浮层/挂件三层就绪与模板调原生条件。
- **直播互动**：随机连麦、PK 邀请与规则、上下滑引导、点赞、评论、关注、礼物、购物袋/讲解贴片；`DexTransitionFragment` 处理模块过渡页与动态插件转交。
- **开播与视频制作**：封面拍摄 `pdd_live_publish_cover_shoot.html`、封面裁剪 `pdd_live_publish_cover_crop.html`、`video_edit_publish.html` 编辑发布（视频/动态 Bundle 两路）、`video_edit_pic_publish_dex.html` 图文发布、`pdd_vk_mix_video.html` 混剪、`pdd_edit_crop_video_fragment.html` 裁剪、`pdd_capture_select_video_v2.html` 选视频、`pdd_vk_common_lego_album.html` 相册、`pdd_capture.html` 通用拍摄、`comm_pictures.html` 选图。
- **短视频与广告**：`moore_video.html` 短视频流、`moore_video_goods_ad.html` 视频商品广告、`moore_pic_text_detail.html` 图文详情；广告间隔由列表解析、滑动计数与替换条目控制，跳过按钮随播放进度变化，滑不动时有两套控制；视频评论图片与关闭、短剧选集、上一条/下一条与浮层展示/举报/删除、直播间封面浮卡与短视频内嵌模板操作编号。

---

## 7　账号、设置与系统工具

|功能|路由 / 类|
|---|---|
|登录 / 营销登录 / 国际手机号 / 验证码 / 切换账号|`login.html`、`market_login.html`、`international_phone_login.html`、`yzm_receive.html`（确认/取消/关闭对话框）、`login_exchange_account.html`；二次返回 2000 ms 退出提示|
|个人资料与头像|`personal_profile.html`、`history_profile_photo.html`、`profile_crop.html`（裁剪结果写回 Activity）|
|账号管理与二维码|`account.html`、`my_qr_code.html`、`qr_scan.html`|
|设置|`setting.html`：`1ba9` 打开 `pdd_network_diagnose.html`；`1b53` 检查退出建议配置（`logout_pop_up_link` 弹层 / 建议页 / 本地两种 style）；点击入口不等于已退出|
|网络诊断|`pdd_network_diagnose.html`（`NetworkDiagnoseFragment`）|
|消息设置|`messages_settings.html`|
|通用弹层与权限|`uni_popup.html`、`popup_dialog.html`、`common_float_highlayer.html`、`common_countdown_float_highlayer.html`、`direct_jump_highlayer.html`、`market_permission_request_highlayer.html`（完成码 0/1，**不等于系统已授权**）、`plugin_transition_page.html`|
|动态插件|`DexTransitionFragment`、`arch.vita.client.pushpull.V3FetchRequestComp`、`assets/dynamic/index.html`（`${bundle.js}`）按需拉取远程模块|

### 7.1　路由总表（174 条前台业务页，按功能分组）

> 格式为「功能名 `URL`｜接收类」；同名多类型合并列出。`.html` 是页面标识，不代表网页。

**A. 主导航 / 搜索 / 商品 / 店铺**
首页 `index.html`｜HomeFragment；个人中心 `personal.html`｜PersonalFragment；搜索结果 `search_result.html`｜NewSearchFragment；搜索输入 `search_view.html`｜NewSearchFragment；分类内容 `catgoods.html`｜CategoryFragment；商品详情 `goods.html` / `goods1.html` / `goods2.html`｜ProductDetailFragment；店铺 `mall_page.html`｜MallFragment；店内搜索 `mall_search_result.html`｜MallSearchFragment；店内搜索新版 `mall_new_search_result.html`｜NewMallSearchResultFragment；店铺评价 `mall_comment.html`｜MallCommentFragment；店铺评价浏览 `mall_comment_browse.html`｜MallCommentListBrowserFragment；店铺分类 `comm_mall_cate_view.html`｜MallProductSortFragment；关注上新 `psnl_mall_collection.html`｜FavoriteMallNewArrivalFragment；种草页 `plant_grass_page.html`｜PlantGrassFragment；上新媒体浏览 `fav_arr_media_browser_fragment.html`｜FavArrMediaBrowserFragment；商品收藏 `transac_batch_list.html`｜FavListNewFragment；商品图集 `goods_photo_browse.html`｜GoodsPhotoBrowseFragment；规格图集 `pdd_photo_goods_sku.html`｜SkuPhotoBrowseFragment；图片搜索结果 `dp_search_result.html` / `sjs_search_img.html`｜NewImageSearchFragment；搜图备用页 `dp_search_result.html`｜ImageSearchBackUpFragment；图片拍摄 `search_image_capture.html` / 自动搜图 `pdd_auto_image_search_page.html`｜ImageSearchFragmentV4；活动专题 `subjects.html`｜SubjectsExtFragment；上传商品列表 `upload_goods_list.html`｜GoodsListFragment。

**B. 交易 / 订单 / 物流 / 地址 / 评价**
登录 `login.html`｜LoginFragment；营销登录 `market_login.html`｜MarketLoginFragment；订单列表 `orders.html`｜OrderListFragment；订单搜索 `transac_orders_search_results.html`｜OrderSearchFragment；结算网页层 `checkout_web_dialog.html`｜SkuCheckoutWebDialogFragment；收货地址 `addresses.html`｜AddressLegoFragment；物流详情 `goods_express.html`｜ExpressMapFragmentWithWeb；发表评价 `comments.html`｜OrderCommentFragment；追加评价 `additional_comments.html`｜OrderAdditionalCommentFragment；商品评价 `goods_comments.html`｜CommentListFragment；评价浏览 `goods_comment_browse.html`｜CommentBrowseFragment；评价浏览新版 `goods_comment_browse_new.html`｜NewCommentBrowseFragment；评价图片列表 `goods_comment_picture_list.html`｜CommentPictureListBrowseFragment；评价拍摄 `pdd_comment_camera.html` 及 v2/v3/v4｜CommentCameraFragment；评价相册浏览 `pdd_comment_camera_album_browser.html`｜CommentCameraAlbumPhotoBrowserFragment；评价视频编辑 `comment_video_edit.html`｜VideoEditPreviewFragment；评价视频播放 `pdd_comment_video_play.html`｜VideoPlayFragment；选择商品图片 `comm_pictures.html`｜CommentChosenPicsFragment；高清评价浏览 `pxq_hq_review_goods_media_browser.html`｜PxqReviewGoodsBrowserFragment；评价媒体浏览 `comment_media_browse.html`｜CommentMediaBrowseFragment；视频浏览 `video_container_common.html`｜NewMediaBrowseFragment；聊天合单支付 `pdd_chat_combined_payment_v2.html`｜ChatFavListFragment；聊天红包支付 `pdd_chat_hong_bao_pay.html`｜HongbaoPayFragment。

**C. 个人中心 / 设置 / 账号 / 系统**
设置 `setting.html`｜SettingFragment；历史头像 `history_profile_photo.html`｜HistoryProfilePhotoFragment；个人资料 `personal_profile.html`｜ProfileFragment；头像裁剪 `profile_crop.html`｜CropFragment；网络诊断 `pdd_network_diagnose.html`｜NetworkDiagnoseFragment；消息设置 `messages_settings.html`｜MessageSettingFragment；账号管理 `account.html`｜AccountFragment；扫码 `qr_scan.html`｜QrScanFragment；国际手机号登录 `international_phone_login.html`｜InternationalPhoneLoginFragment；切换账号 `login_exchange_account.html`｜SwitchAccountTabFragment；接收验证码 `yzm_receive.html`｜ReceiveYzmFragment；个人二维码 `my_qr_code.html`｜MyQrCodeFragment。

**D. 钱包与支付**
钱包首页 `transac_wallet.html`；银行卡列表 `transac_wallet_cards.html`；支付设置 `transac_wallet_settings.html`；充值 `transac_wallet_recharge.html`；支付落地页 `wallet_pay_landing.html`；钱包密码 `wallet_passwd.html`；选卡 `wallet_select_card.html`；身份证上传 `transac_wallet_idcard_upload.html`；钱包图片浏览 `wallet_photo_browser.html`；提现结果 `transac_wallet_withdraw_result.html`；手势锁 `transac_wallet_pattern_lock.html`；安全设置 `transac_wallet_safety_setting.html`；手势锁设置 `transac_wallet_pattern_lock_settings.html`；重设方式 `transac_wallet_reset_pwd_choose.html`；分期选卡 `wallet_select_installment_card.html`；金额隐私 `transac_wallet_money_privacy.html`；数字证书 `transac_wallet_digital_cert.html`；卡片识别拍摄 `transac_wallet_ocr_camera.html`；识别结果 `transac_wallet_ocr_result.html`。

**E. 消息 / 客服 / 聊天**
会话详情 `chat_detail.html`｜MallChatFragment；消息列表 `chat_list.html`｜ChatTabFragment；官方会话 `official_chat.html`｜OfficialChatFragment；店铺会话 `mall_chat.html`｜MallChatFragment；权益客服 `premium_rights_agent_chat.html`｜PremiumRightsAgentChatFragment；商家聊天设置 `mall_chat_setting.html`｜MallChatSettingFragment；会话地图 `chat_nav_map.html`｜ChatMapFragment；消息放大 `pdd_chat_message_zoom_in.html`｜MessageZoomInFragment；表情详情 `pdd_chat_gif_detail.html`｜GifDetailFragment；聊天设置 `pdd_chat_setting.html`｜SingleSettingFragment；物流会话 `unique_logistic_chat.html`｜LogisticsNewChatFragment；聊天大图 `chat_big_image_preview.html`｜BigImagePreviewFragment；聊天动态模板 `chat_lego_template.html`｜ChatLegoMessageBoxAlertFragment；消息盒子 `chat_msg_card.html`｜NotificationBoxFragment；消息盒子设置 `notification_box_setting.html`｜NotificationBoxSettingFragment；通知设置 `notification_box_notify_setting.html`｜ActivityNotifySettingFragment；消息菜单弹层 `message_box_menu_alert.html`｜ChatLegoMessageBoxAlertFragment；直播达人聊天 `pdd_chat_live_expert.html`｜DaRenChatFragment；达人资料 `pdd_chat_daren_userinfo.html`｜DarenUserFragment；买菜聊天 `chat_detail_ddmc.html`｜MaiCaiChatFragment；工单会话 `official_ticket_chat.html`｜OfficialTicketChatFragment；集运会话 `consolidation_chat.html`｜ConsolidationChatFragment。

**F. 好友 / 动态 / 红包**
动态个人页 `timeline_user_profile.html`；好友列表 `my_friends.html`；好友搜索 `friends_search.html`；自我介绍弹层 `friends_self_intro_pop.html`；好友申请 `friends_requests.html`；通讯录好友 `friends_conatct_list.html`；通讯录搜索 `friends_contact_search.html`；动态首页 `timeline.html`；动态详情浮层 `pdd_moments_detail_v2_popup.html`；互动通知 `timeline_notification.html`；动态详情 `timeline_detail_launch.html`；评论选商品 `timeline_comments_goods_selected.html`；评论搜商品 `timeline_moments_goods_search.html`；动态聊天 `moments_chat.html`；媒体选择 `pdd_moments_image_picker.html`；媒体预览 `pdd_pisces_preview.html`；选择好友 `timeline_friends_selection.html`；红包遮罩 `moment_chat_red_packet_mask_popup.html`；发红包 `moments_send_red_packet.html`；红包详情 `moments_red_packet_chat_detail.html`；星标好友引导 `pdd_moment_star_friend_guide_popup.html`；社交拍摄 `pdd_moments_social_capture.html`；视频预览 `pdd_moments_video_preview.html`；发布面板 `timeline_send_moments_panel_popup.html`；互动红包 `timeline_interaction_red_envelope.html`；好友选择浮层 `timeline_friends_selector_container_popup.html`；星标管理引导 `pdd_moment_star_friend_manage_guide_popup.html`；群排行 `pdd_moments_group_ranks_page.html`；红包容器 `pxq_red_envelope_container.html`；好友提醒 `pdd_moments_remind_friend_detail.html`；媒体浏览 `pxq_media_browser.html`；简易媒体浏览 `pxq_easy_mode_media_browser.html`；详情弹层 `pdd_moments_detail_popup.html`；好友详情弹层 `pdd_moments_list_friend_detail_popup.html`；领取转账红包 `pdd_transfer_red_packet_receive.html`；跟买红包详情 `follow_buy_red_packet_detail.html`；推荐历史 `pdd_moments_rec_history.html`；添加好友引导 `pdd_social_add_friends_share_guide.html`。

**G. 直播 / 短视频 / 发布**
直播间 `live_room.html`｜GalleryFragment；单直播间 `single_live_room.html`｜PDDLivePlayFragment；直播标签页 `pdd_live_tab_list.html`｜LiveTabFragment；直播底部面板 `pdd_live_lego_bottom_sheet.html`｜LegoBottomSheetDialogHostFragment；直播结束 `live_publish_end.html`｜PublishEndFragment；封面拍摄 `pdd_live_publish_cover_shoot.html`；封面裁剪 `pdd_live_publish_cover_crop.html`｜PublishCoverCropFragment；编辑发布 `video_edit_publish.html`｜VideoEditAndPublishFragment（含 dex 模块）；图文发布 `video_edit_pic_publish_dex.html`；混剪 `pdd_vk_mix_video.html`｜VideoCaptureMixCameraFragment；视频裁剪 `pdd_edit_crop_video_fragment.html`；短视频 `moore_video.html`｜MooreVideoGalleryFragment；视频商品广告 `moore_video_goods_ad.html`｜GoodsAdGalleryFragment；图文详情 `moore_pic_text_detail.html`｜MoorePicTextDetailFragment；选择视频 `pdd_capture_select_video_v2.html`｜CaptureCameraAlbumV2Fragment；动态相册 `pdd_vk_common_lego_album.html`｜LiveCommonCameraAlbumFragment；通用拍摄 `pdd_capture.html`｜VideoCaptureGalleryFragment。

**H. 通用浮层 / 插件 / 权限**
通用浮层 `uni_popup.html`；对话框 `popup_dialog.html`；普通浮层 `common_float_highlayer.html`；倒计时浮层 `common_countdown_float_highlayer.html`；直接跳转层 `direct_jump_highlayer.html`；模块过渡 `plugin_transition_page.html`｜DexTransitionFragment；权限请求层 `market_permission_request_highlayer.html`；高清评价浏览 `pxq_hq_review_goods_media_browser.html`；视频浏览 `video_container_common.html`。

---

# 第二部分　禾集后端全功能清单（可运行等价实现）

代码位于 `禾集/server-rs/src/`：`main.rs` HTTP 入口、`auth.rs` 身份与会话、`service.rs` 业务分发与事务、`db.rs` 建表与连接池、`error.rs` 统一校验。单端口提供 `/api/{path}`、`/photo/:id`、`/health` 与 `web/dist` 静态托管。

## 8　34 个 API 接口逐一详解

权限分档说明：**匿名**＝无需令牌；**顾客**＝仅非管理员有效；**商家**＝仅管理员；**登录**＝两者皆可。请求统一 `POST /api/{path}` + JSON body，`Authorization` 头携带令牌。

### 8.1　认证与账号安全（5）

|接口|权限|请求字段|实现要点与返回|
|---|---|---|---|
|`register`|匿名|`username`(2–24位汉字/字母/数字/_)、`password`(8–128位)|不接受角色字段；16 B 随机盐 + PBKDF2-HMAC-SHA256 **60 万轮**；生成 `user:<16B hex>` 账号 ID；用户名唯一冲突报错；返回 `{token, username}`|
|`login`|匿名|`username`、`password`|按用户名读取盐/轮数/摘要，常量时间比较，校验 `enabled=1`；返回令牌与用户名|
|`admin-login`|匿名|`password`|与 `HEJI_PASSWORD`（默认 `heji2026`）常量时间比较，身份 `admin`；返回令牌|
|`logout`|登录|—|从内存会话表移除当前令牌，立即失效；返回 `{}`|
|`password`|顾客|`current`、`password`(新)|校验原密码与新旧不同；**两轮 PBKDF2 600k**；换盐重算摘要并 `revision+1`，旧会话立即失效；事务提交|

会话实现：256 位随机数 URL-Safe Base64，仅存服务端内存，有效期 2 小时；每次 `identity()` 惰性清理过期项；顾客身份每次请求校验 `enabled=1 AND revision=?`。

### 8.2　目录与商品（7）

|接口|权限|请求字段|实现要点与返回|
|---|---|---|---|
|`catalog`|匿名|—|返回 `categories`、`images`（预置图片号映射）、`goods`（仅 `active=1`，按 id 倒序）；登录用户沿用自身身份|
|`products`|商家|—|同上但包含下架商品，供后台管理|
|`categories`|商家|—|分类列表 + 每类商品数 `amount`|
|`category-save`|商家|`name`、`id?`、`original?`|新增（名称不得为「全部商品」且去重）或改名；改名同步更新全部商品 `category` 并 `version+1`；用 `original` 乐观锁防并发覆盖|
|`category-delete`|商家|`id`、`original`|删除前检查是否仍有商品引用，有则拒绝；`original` 校验防并发|
|`save`|商家|`id?`、`version?`、`name`、`category`、`origin`、`unit`、`price`(分)、`stock`、`image?`、`upload?`、`description`、`active`|新增或带 `version` 乐观锁更新商品；分类必须存在；支持内联上传图片；库存/价格/名称全范围校验|
|`upload`|商家|`upload`(Base64 JPEG)|校验魔数 `FFD8FF`、尾 `FFD9`、100 B–2 MB，存 `photo` BLOB，返回 `image = 1000 + id`；`/photo/:id` 返回 `image/jpeg` + `nosniff` + `no-store`|

### 8.3　顾客交易与资料（12）

|接口|权限|请求字段|实现要点与返回|
|---|---|---|---|
|`cart`|顾客|`id`、`delta`(-1/0/1)|`delta=0` 或结果 ≤0 删除；增量 >0 校验上架、库存与 999 上限；返回完整 `personal`|
|`favorite`|顾客|`id`|有则取消，无则校验上架后收藏；返回完整 `personal`|
|`personal`|顾客|—|聚合返回 `username`、`cart`（`pid→qty` 映射）、`favorites` 数组|
|`profile`|顾客|—|返回昵称、手机、邮箱、`selected` 与地址簿列表|
|`profile-save`|顾客|`nickname?`、`phone?`、`email?`|长度、11 位手机号、邮箱格式校验后更新并返回最新 `profile`|
|`address-save`|顾客|`id?`、`version?`、`recipient`、`phone`、`address`、`is_default?`|新增或带 `version` 乐观锁修改；保证每账号最多一个默认地址（部分唯一索引 `one_default`）；无默认时自动选最小 id|
|`address-default`|顾客|`id`、`version`|乐观锁校验后置为默认，清除原默认|
|`address-delete`|顾客|`id`、`version`|乐观锁校验后删除地址|
|`place`|顾客|`request`、`recipient`、`phone`、`address` 或 `address_id`+`address_version`、`items:[{id,qty,price}]`、`direct?`|(owner,request) 幂等；地址版本乐观锁；手机号校验；购物车一致性（direct 跳过）；价格必须与库一致；条件扣库存；写 `item` 名称/规格/价格快照；只删除本次下单商品；返回 `{id}`|
|`orders`|顾客|—|本人订单列表，`items` 联表带商品图与评价/回复信息，惰性触发自动确认|
|`review`|顾客|`oid`、`pid`、`rating`(1–5)、`comment`(≤500)|仅允许评价本人「已完成」订单中商品；`INSERT OR IGNORE` 防重复；返回 `{}`|
|`sign-in`|顾客|—|服务端按北京时间自然日计算签到；14 天奖励 `[18,58,66,18,42,18,111,18,18,18,18,18,18,551]` 分（合计 9.90 元）；同日幂等（返回 `credited:false, reward:0`）；断签或满 14 天重启天数；写 `signedDate/signDays/signCash/signReward`；返回 `{data,version,credited,reward}`|

> `change_password` 在 `auth.rs` 中实现，由 `main.rs` 在鉴权后直接分发，故认证类合计 5 个接口。

### 8.4　评价、订单状态与商家运营（8）

|接口|权限|请求字段|实现要点与返回|
|---|---|---|---|
|`product-reviews`|匿名|`pid`|商品详情评价列表（最近 20 条），联表返回评分、内容、时间、商家回复与用户名|
|`transition`|顾客/商家|`id`、`status`|订单状态机：待发货 → 顾客可取消、商家可取消或配送中；配送中 → 已完成（含自动确认）；非法跃迁拒绝；取消按 `item` 快照返还库存|
|`all`|商家|`owner?`|全部订单或按账号筛选，结构同 `orders`|
|`reviews`|商家|—|全部评价列表，联表显示商品名与顾客用户名|
|`reply`|商家|`oid`、`pid`、`reply`(≤500)|写回回复内容与时间，返回 `{}`|
|`users`|商家|—|顾客列表 + 订单数、最近下单时间、已完成消费总额|
|`user-status`|商家|`id`、`enabled`(0/1)|启停账号并 `revision+1`，使该账号全部旧令牌立即失效|
|`stats`|商家|`days`(7 或 30)|`report()` 按已完成订单统计每日销售额/笔数、分类占比、销量 Top 5|

### 8.5　通用持久化状态层（2）

|接口|权限|请求字段|实现要点与返回|
|---|---|---|---|
|`state-get`|匿名/登录|`scope?`|匿名仅可读 `merchant` 或空 scope；顾客可读 `merchant` 与自身 `user:*`；商家可读 `merchant`、任意 `user:*` 与 `all-users`（聚合全部顾客状态）；读取前惰性迁移旧双前缀键|
|`state-set`|登录|`scope?`、`data`(对象)、`version?`|顾客仅可写自身 `user:*`，商家可写 `merchant`/`user:*`；`version>0` 乐观锁更新，`version=0` 走 `INSERT ... ON CONFLICT DO NOTHING` 首次创建，省略版本则 UPSERT；普通顾客写入**不得覆盖/伪造** 4 个签到字段；上限 250 KB|

### 8.6　非 /api 端点（3）

|路径|权限|功能|
|---|---|---|
|`GET /photo/:id`|匿名|读取 `photo` BLOB，id 映射 `1000+rowid`；`image/jpeg`、`nosniff`、`no-store`，在 `spawn_blocking` 中走连接池|
|`GET /health`|匿名|探活，返回 `{"ok":true,"service":"heji"}`|
|`GET /*`|匿名|`ServeDir` 托管 `web/dist`（支持目录 index.html），前端路由由 React 管理|

## 9　11 张数据表与约束

|表|关键字段与约束|
|---|---|
|`product`|`id`、`name UNIQUE`、`category`、`origin`、`unit`、`price CHECK(price>0)`（分）、`stock CHECK(stock>=0)`、`image`、`description`、`active`、`version` 乐观锁|
|`category`|`id`、`name UNIQUE COLLATE NOCASE NOT NULL`|
|`photo`|`id`、`data BLOB`|
|`review`|`oid`、`pid`、`rating CHECK(1..5)`、`comment`、`created`、`reply`、`replied`，`PRIMARY KEY(oid,pid)`，外键引用 `item(oid,pid)`|
|`account`|`id TEXT PRIMARY KEY`（`user:<hex>`）、`username UNIQUE COLLATE NOCASE`、`salt`、`digest`、`rounds`、`nickname`、`phone`、`email`、`enabled`、`revision`|
|`address_book`|`id`、`owner` 外键、`recipient`、`phone`、`address`、`is_default`、`version`；部分唯一索引 `one_default(owner) WHERE is_default=1`|
|`cart`|`(owner,pid)` 主键、`qty` 1–999|
|`favorite`|`(owner,pid)` 主键|
|`orders`|`id`、`owner`、`recipient`、`phone`、`address`、`created`、`status`、`total`、`request`；幂等唯一键 `(owner,request)`|
|`item`|`oid`、`pid`、`name`、`category`、`unit`、`price`、`qty`——**下单时行快照**，商品改名改价不影响历史订单|
|`app_state`|`scope TEXT PRIMARY KEY`、`data TEXT`(JSON)、`version` 乐观锁；索引 `by_status_created`、`review_by_pid` 等加速订单与评价查询|

## 10　通用状态层承载的全部业务功能

`app_state` 的 `scope` 分为 `user:<hash>`（顾客私有）、`merchant`（匿名可读的店铺展示状态）、`all-users`（仅商家聚合读）。以下为前后端实际使用的全部状态字段：

**顾客私有状态（`user:*`，`DEFAULT_USER_STATE`）**

|字段|承载功能|
|---|---|
|`settings`|通知消息、支付振动、夜间模式（`.phone.night` 真实生效）、个性化推荐、通讯录开关|
|`searchHistory`|搜索历史记录|
|`follows` / `shopFollows`|主播/视频作者关注（驱动关注流）与店铺关注|
|`coupons` / `claimedCoupons`|券模板领取状态与已领券包|
|`signedDate` / `signDays` / `signCash` / `signReward`|服务端独占的签到记录与累计演示奖励（普通 `state-set` 不可篡改）|
|`monthCard`|省钱月卡状态|
|`invites` / `inviteCode`|邀请记录与邀请码（邀请奖励 1000 分）|
|`bargain`|砍价进度与完成标记|
|`wallet`|演示钱包余额（合计显示为 `wallet + signCash`）|
|`footprints`|历史浏览足迹（按名称去重，最多 20 条，带时间与价格）|
|`aftersales`|售后申请与商家处理结果|
|`urges`|催发货记录|
|`videoComments`|短视频评论|
|`chats`|客服会话消息|
|`trainOrders`|火车票演示订单|
|`shares`|分享记录|
|`reviews`|顾客端评价缓存/展示|

**商家共享状态（`merchant`，`DEFAULT_MSTATE`）**

|字段|承载功能|
|---|---|
|`shop`|店名、类目、发货地址、退货地址、电话、**自动确认收货天数**（与后端 `auto_confirm` 联动）|
|`coupons`|优惠券投放/暂停/加投（券 ID 保持稳定避免领券串券），匿名可读供首页国补券与领券中心展示|
|`seckills`|秒杀报名与移除（价同步秒杀区）|
|`groups`|拼团开启与置顶|
|`withdraws`|提现申请记录|
|消息中心 / 结算账单 / 客服回复|通过 `all-users` 聚合读取顾客 `aftersales`、`urges`、`chats`、`reviews`，商家通过 `replyUserState(scope, patch)` 写回对应顾客状态，实现跨端真实联动|

## 11　后端机制与不变量清单（「怎么实现」的核心）

|机制|实现|
|---|---|
|统一入口与限流|`api_handler` 校验 Origin（`HEJI_ORIGIN`，支持 `*`）→ 解析路径 → 按接口限流（普通 64 KB、`save`/`upload` 2.9 MB、`state-set` 256 KB）→ 身份解析 → 权限分档 → `service::dispatch`|
|CPU/IO 隔离|PBKDF2 600k 与同步 SQLite 全部放进 `tokio::task::spawn_blocking`；6 并发注册时普通读接口平均延迟从 54.1 ms 降到 **2.9 ms（18.7 倍）**，峰值 275.5 → 10.4 ms（26.5 倍）|
|读写分离|`can_run_read_only()` 判定只读接口免锁免事务；写操作取进程内 `DB_TX_LOCK` 后 `BEGIN IMMEDIATE`，成功 `COMMIT`，失败 `ROLLBACK`，保证失败零副作用|
|连接池与 WAL|按 `db_path()` 分桶连接池（空闲上限 16）；`journal_mode=WAL`、`synchronous=NORMAL`、`temp_store=MEMORY`、`cache_size=-8000`、`busy_timeout=8s`；release 实测 `/api/catalog` 顺序平均 **0.359 ms**，200 并发 56.2 ms（**3,562 req/s**）|
|下单幂等|`(owner, request)` 唯一键，重复请求直接返回已有订单号；直购 `direct=true` 跳过购物车一致性且只删本次商品|
|乐观锁|商品 `version`、地址 `version`、分类 `original`、账号 `revision`、`app_state.version` 全链路乐观锁|
|订单状态机|待发货 → 已取消 / 配送中 → 已完成；取消按 `item` 快照返还库存；`auto_confirm` 在订单/统计入口惰性执行，读取商家「发货后 N 天」设置或 `HEJI_AUTO_CONFIRM_DAYS`/`HEJI_AUTO_CONFIRM_SECS`，无需 cron，适配云原生仅预览模式|
|签到安全|业务日固定北京时间 UTC+8；奖励与日期全由服务端算；同日幂等；普通 `state-set` 强制保留 4 个签到字段；旧双前缀键惰性迁移|
|权限表一致|`main.rs` 的 `customer_only`（13）/ `merchant_only`（12）与 `service.rs` 的 `ADMIN_PATHS`（12）由测试断言集合相等且无交集|
|输入校验|`ensure` / `string` / `number` 统一范围校验；手机号 11 位数字且 1 开头；邮箱格式；商品价格/库存/名称长度；分类删除前引用检查；商家端用户内容 `esc()` 转义与弹幕 `textContent` 防注入|
|形式化不变量|I1 作用域规范化幂等、I2 旧键迁移幂等无损、I3–I5 签到幂等/隔离/防伪造/天数范围、I6–I7 权限与乐观锁单调、I8–I10 订单原子性与直购保留购物车、I11–I12 权限表一致、I22 会话不可伪造与撤销、I23 自动确认收货、I24 并发事务 0 次 503|
|测试覆盖|Rust **30/30** 单元与属性测试（确定性 xorshift64）、前端 **35/35**、浏览器全量交互巡检 **47/47** + 街机 **39/39** + 视频/分享 **15/15** + 横屏 **8/8**|

---

# 第三部分　禾集前端全功能清单

## 12　顾客端（5 个一级 tab + 50 个二级页）

底栏为 **首页 / 视频 / 领钱 / 聊天 / 我的**；全站 Lucide 线性图标、零 emoji 与文本符号、朱砂 `#D33A2A` + 象牙米白 `#FAF9F5` + 中文衬线统一视觉。

### 12.1　一级 tab 功能

|tab|功能|
|---|---|
|首页|紧凑搜索、五项快捷入口、买菜窄条、国补券条、秒杀区、双列商品卡（全部由后端目录与共享商家状态驱动）；分类筛选、搜索、点商品先弹广告|
|视频|推荐/关注双流无限滚动（题材种子库 24 主体 × 18 动作 × 14 背景 = **6048 种**组合，相邻 seed 不撞图）；双击点赞、心形飘字、评论抽屉、小黄车挂车、右滑进商品、关注作者/主播、直播入口、种子库入口、每日签到自动弹窗|
|领钱|签到奖励卡（8 张）、14 天周期与累计现金、月卡、砍价、领券、邀请|
|聊天|聊天中心：官方优惠、本人最新订单物流、真实客服会话（标明早前示例为演示）|
|我的|四项订单入口与实时角标、五项功能、账号信息、改密、地址、客服、车票、商家中心入口、我的评价、我的拼单、夜间模式|

### 12.2　50 个二级页全表

`recharge` 话费充值、`sign` 签到领现金、`invite` 邀友得红包、`orders` 我的订单、`orderdetail` 订单详情、`favorites` 商品收藏、`history` 历史浏览、`coupons` 我的优惠券、`aftersale` 退款/售后、`shops` 店铺关注、`settings` 设置、`service` 专属客服、`train` 火车票、`livelist` 全部直播、`chat` 消息会话、`showcase` 商品橱窗、`share` 分享好物、`search` 搜索、`vege` 禾集买菜、`checkout` 收银台、`paypwd` 输入支付密码、`payloading` 支付处理中、`paysuccess` 支付结果、`loan` 禾集借钱、`loanaudit` 审核中、`loansuccess` 借款结果、`repayplan` 还款计划、`productdetail` 商品详情、`account` 账号信息、`privacy` 隐私设置、`about` 关于禾集、`address` 收货地址、`addressEdit` 编辑地址、`cart` 购物车、`logistics` 物流详情、`writeReview` 发表评价、`myReviews` 我的评价、`groupbuy` 我的拼单、`couponcenter` 领券中心、`shareResult` 分享成功、`settleSuccess` 提前结清、`trainBook` 车票预订、`host` 个人主页、`changepwd` 修改密码、`seeds` 题材种子库、`monthcard` 省钱月卡、`bargain` 砍价免费拿、`doc` 条款说明、`trainOrders` 车票订单、`aftersaleApply` 申请售后。

> 所有入口均有真实后续页（REA / CDP 全量巡检 47 项验证），无死链与 toast 占位。

### 12.3　广告、落地页与街机小游戏

- **广告插屏硬规则**：点商品先弹广告；右上大 × 为**假关闭** → 落地页视频 `ad-video.mp4`（自动循环、强制 `volume=1`、不静音，被拦截时监听一次 pointerdown 重试）；左上小 × 为**真关闭** → 商品详情；广告期间循环播《朋友的酒》MP3 且无静音入口；进入落地页暂停 MP3 避免两首同响，离开落地页强制暂停视频并清 `currentTime`。
- **广告轮换**：`adSeqRef` 奇数次普通广告、偶数次街机广告，四款游戏按 `snake / pac / tetris / match` 轮换。
- **四款 Canvas 小游戏**（`GameArcade.jsx`）：贪吃蛇（贪心避障 AI 演示）、吃豆人（BFS 找豆、经典蓝迷宫 21×25、四色幽灵、能量豆、交换格判死、受惊幽灵与额外生命）、俄罗斯方块（枚举旋转×落点选最少洞、落点幽灵预览、上键旋转）、消消乐（随机有效交换、300 分通关、连击倍率、死局自动重排）；子步线性插值 + 离线 Canvas 缓存 + HiDPI（DPR ≤3）；键盘（方向键/WASD、空格直落、P 暂停、Enter 重开）与触屏虚拟按键/滑动手势；`localStorage` 保存历史最佳；全屏层含暂停/退出，退出从直播间进入则回直播间，否则回商品详情。
- **统一分享链接**：全站分享入口统一使用 `SHARE_LINK`，复制链接与分享成功页一致。

### 12.4　直播与视频专项

- 直播间：程序化 SVG 动画场景、讲解小贴片（缩略图/「讲解中」/「还有 n 款」，左上 × 直接移除、删一个下一个顶上、全部删完消失，点本体走广告链路）、上下架联动（商家下架自动移除、新品补位、改价同步）、连点点赞无上限 + 飘心动画、关注体系与主播主页（按账号名确定性分配粉丝数与 3–6 件商品）、弹幕 `textContent` 防注入。
- 短视频：无限滚动追加（6→9→…）、评论桶按 `seed % COMMENTS.length` 映射防越界、点赞弹跳与 `+1` 浮字、关注流由 `follows` 驱动且作者严格一致、无关注时空态引导。

## 13　商家端（4 个一级 tab + 12 个二级页）

入口 `/merchant.html` 或顾客端「我的 → 商家中心」，口令 `heji2026`（`HEJI_PASSWORD` 可覆盖），与顾客会话分离、共用同一套 Rust API。

|一级分区|功能|
|---|---|
|看板 `dash`|`stats(days=7)` 驱动近 7 日柱状图、分类占比、销量前五、今日营业额/成交/在售/待发货 KPI、待回复评价、库存预警与铃铛角标|
|商品 `goods`|`products` 列表、`save` 改价/补库存/上下架（库存 0 不可上架）/新增商品（分类须存在）、图片上传 `upload` + `/photo/:id` 展示、乐观锁防并发覆盖|
|订单 `order`|`all` 按状态筛选（全部/待发货/配送中/已完成/已取消）、订单详情、按订单 `id` 定位发货弹窗走 `transition`|
|我的 `me`|店铺设置、优惠券、秒杀、拼团、提现、结算账单、评价管理、客服消息与返回顾客端入口|

**12 个二级页**：`price` 修改价格、`addgood` 新增商品、`reviews` 评价管理（打开时按需刷新真实评价）+ 商家回复、`withdraw` 资金提现、`coupon` 优惠券管理（投放/暂停/加投）、`seckill` 限时秒杀（报名/移除）、`group` 拼团管理（开启/置顶）、`msg` 客服消息、`shopset` 店铺设置（同步看板店名与自动确认天数）、`bill` 结算账单、`orderdetail` 订单详情、`notice` 消息中心（催发货/售后/未回复评价，显示顾客用户名而非内部哈希）。

---

# 第四部分　功能覆盖对照表

|功能域（拼多多已核实）|禾集实现|实现方式|
|---|---|---|
|首页频道 / 分类 / 商品详情 / 搜索|已实现|`catalog`、`products`、`categories` + 前端分类/搜索/详情页；广告插屏链路完整|
|购物车 / 收藏 / 足迹 / 地址簿|已实现|`cart`、`favorite`、`personal`、`profile`、`address-*`；足迹在 `app_state`|
|结算 / 下单 / 订单状态 / 取消回补 / 自动确认收货|已实现|`place` 事务幂等 + `transition` 状态机 + `auto_confirm` 惰性执行|
|物流时间线 / 催发货 / 申请售后|已实现（演示数据）|订单详情按状态推导物流轨迹；催发货与售后在 `app_state` 与商家消息中心真实联动|
|评价 / 追评 / 图片视频 / 商家回复|部分实现|真实评价提交 `review`、商品评价 `product-reviews`、商家回复 `reply`；追评与视频编辑未实现|
|登录 / 注册 / 改密 / 停用 / 会话失效|已实现|`auth.rs` PBKDF2 600k + 内存令牌 + `revision`|
|优惠券 / 签到 / 月卡 / 砍价 / 邀请|已实现（演示奖励）|`sign-in` 服务端幂等奖励 + `state-get`/`state-set` 与商家 `coupons` 联动|
|广告插屏 / 落地页 / 小游戏 / 音乐|已实现（按课程规则）|双假/真关闭、落地页视频、《朋友的酒》循环、四款 Canvas 街机|
|短视频 / 直播 / 关注 / 点赞 / 讲解贴片 / 主播主页|已实现（程序化内容）|SVG 场景 + 6048 题材组合、关注流、连点点赞、贴片上下架联动|
|消息 / 客服 / 聊天中心|已实现（演示会话）|`ChatHub` + `state` 持久化客服会话，商家 `replyUserState` 真实回复|
|商家后台 / 商品分类管理 / 数据看板|已实现|`products`/`save`/`upload`/`stats`/`users`/`user-status`/`all`/`transition`/`reviews`/`reply` + 12 个二级页|
|钱包 / 银行卡 / 支付设置 / 手势锁 / 数字证书 / OCR|未实现真实金融能力|顾客端提供演示钱包余额与借钱/还款/充值等二级页；不接真实支付与金融接口|
|拼团列表 / 参团 / 合单支付 / 店铺首页|部分实现|拼单、拼团管理、我的拼单与优惠券联动在状态层；无真实多人成团与合单交易引擎|
|好友 / 通讯录 / 动态 / 群排行 / 互动红包|未实现|仅有关注体系与主播/作者个人主页|
|拍照搜图 / 语音搜索 / 语音消息 / 会话地图|未实现|搜索为关键词历史与目录匹配|
|动态插件 / 远程 Bundle / Lego 模板引擎|未实现|禾集为 Vite+React 构建产物，无远程脚本装载|
|网络诊断 / 扫码 / 权限提示 / 账号切换|部分实现|设置页夜间模式等真实生效；无真实网络诊断与扫码硬件能力|

---

# 第五部分　不能从安装包确认的部分

1. 拼多多服务端源码、数据库 Schema、真实机房部署与微服务拆分；
2. 线上广告真实投放间隔、出价与人群定向、排序策略与 Experiments 分组结果；
3. 远程 Lego 模板与动态插件的实际脚本、按钮文案与最终落地内容；
4. 真实账号可见的活动楼层、弹层频次、成交与到账结果；
5. 客户端埋点的可见曝光比例、停留时间去重策略与服务端落库方式。

以上属于服务端与运行态数据，静态分析客户端无法给出可信结论，本清单不作臆测。禾集侧全部功能均可在 `feature/pdd-promo` 分支的源码与运行实例中核验。

---

## 证据指针

- **前端交互原文**：`课程设计/拼多多前端交互技术文档.md`（39 章、174 条路由、布局与控件编号逐项核实）
- **REA 7.1.0**：`/Users/Zhuanz/Downloads/skill/.rea-local/bin/rea`（`inspect-artifact` 归档清单：4464 节点 / 6 DEX / 24 arm64 库）
- **JADX headless MCP**（REA 同一引擎）：`/Users/Zhuanz/Downloads/skill/.rea-local/engines/jadx.jar`
- **禾集后端**：`禾集/server-rs/src/main.rs`（路由与权限）、`auth.rs`（会话与 PBKDF2）、`service.rs`（34 接口与 24 条不变量测试）、`db.rs`（11 张表与连接池）
- **禾集前端**：`禾集/web/src/App.jsx`（5 tab 与状态层）、`SubViews.jsx`（50 二级页）、`AdOverlay.jsx` / `GameArcade.jsx`（广告与街机）、`SvgScenes.jsx` / `topicSeeds.js`（短视频场景）、`ChatHub.jsx`、`SignIn.jsx`、`web/public/merchant.html`（商家端）
- **交接与验收记录**：`禾集/docs/HANDOFF.md`、`禾集/README.md`
