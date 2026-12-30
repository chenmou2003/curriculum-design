# 拼多多 Android 8.36.0 ｜ 页面、操作、广告与跳转

分析对象为「拼多多官方_main_main_guanwang_ARM32.apk」，包名 `com.xunmeng.pinduoduo`，版本号 83600。使用 REA 7.1.0 的 JADX 桥读取清单、反编译关键方法，并对照六个 DEX 的方法引用和包内资源。

**阅读约定**　“已核实”指配置原文或方法分支。“界面推定”指根据控件和路由还原的用户操作。下文页面名是功能代称。没有运行客户端，无法确认当前账号看到的文案、像素尺寸、楼层顺序和实验分组。

**快速查阅**　商品卡广告见第 4 节，负反馈与浮窗见第 5 节，逐页操作见第 6、8 节，开屏触发与跳过见第 7 节。按目标地址查第 9 节，再用布局短名查第 10 节。路由中的 `.html` 是页面标识，单凭后缀不能判断是不是网页。

## 1　主界面与导航

### 1.1　页面入口和未读提示

已核实 `assets/badge_tabs_config.json` 的分组如下。表中编号用于关联角标配置，不能直接当作屏幕位置或同时显示的标签数量。

|组|目标|页面职责|提示来源|
|---|---|---|---|
|0|index.html|首页|动态计数 badge_timeline 和红点 dot_timeline|
|1|recommended.html|推荐入口|配置未绑定提示|
|2|classification.html|分类入口|配置未绑定提示|
|3|chat_list.html|会话列表|问诊、消息盒子、账号消息盒子、店铺消息、直播达人消息|
|4|personal.html|个人中心|评论计数 badge_comment|
|7|psnl_mall_collection.html|店铺收藏或关注|收藏红点 dot_favorite|

长辈版 `elder_badge_tabs_config.json` 仅给第 3 组配置店铺消息计数。角标文件没有规定多来源如何合并、何时清零，也不能用来推断长辈版只有一个页面。

### 1.2　首页的视觉层级与操作

界面推定，从上到下可按搜索入口、频道切换、活动图标区、商品推荐区和底部导航理解。频道与底部导航是两套操作，前者改变首页内容，后者指向独立一级页面。

- **频道区**　`HomeFragment.onCreate` 设置顶部标签监听，并注册 `key_home_jump_category_page`、`login_status_changed` 等事件。存在从外部事件定位分类的入口，具体选中动画和刷新范围未确认。
- **活动区**　每个入口有图片、标题和独立链接。点击目标由条目决定，同一个专题页能承载不同活动。充值中心和爱逛街的图片地址以 GIF 结尾，是否播放取决于渲染器。
- **推荐区**　`DefaultHomeFragmentDouble` 提供双列布局线索。界面推定为并排商品卡，图片承担主要点击区域，下方展示商品信息。不能据此断言所有频道都为双列。
- **来源参数**　`HomeFragment.uj` 读取 `ad_source_params`，可见 URI 编码和传给首页内容组件的调用。它描述首页进入来源，不能单独用于判定某张卡是否为广告。

### 1.3　内置活动入口全表

按 `assets/raw/homeicon.json` 数组顺序列出。资源地址含 2018 年日期，适合核对路由，不能当作当前线上首屏。style 为原始样式值，log_sn 为配置中的记录编号。

|序|标题|id / group|style|log_sn|点击目标|
|---|---|---|---|---|---|
|1|限时秒杀|36 / 1|2|99956|`spike.html`|
|2|每日清仓|77 / 2|0|99955|`subjects.html?subjects_id=14`|
|3|名品折扣|38 / 3|1|99294|`subjects.html?subjects_id=21`|
|4|天天领现金|39 / 4|0|98484|`mkt_lucky_bag736.html`|
|5|9块9特卖|42 / 7|0|99952|`subjects.html?subjects_id=12`|
|6|助力享免单|40 / 5|0|99287|`mkt_assist_free.html?cid=assist_icon_new`|
|7|天天半价购|79 / 49|0|53271|`mhf_half_list.html`|
|8|1分抽大奖|30 / 26|0|99167|`vns_goods_list.html`|
|9|充值中心|72 / 11|0|99293|`deposit.html`|
|10|爱逛街|16 / 6|0|99290|`subjects.html?subjects_id=15`|
|11|现金签到|74 / 8|0|99288|`mkt_daily999.html`|
|12|食品超市|44 / 9|0|99291|`subjects.html?subjects_id=17`|
|13|砍价免费拿|45 / 10|1|99003|`mkt_bargain_list1.html`|
|14|时尚穿搭|48 / 13|0|99946|`subjects.html?subjects_id=22`|
|15|海淘|49 / 14|0|99948|`haitao.html`|
|16|帮帮免费团|28 / 41|0|97974|`help_free_group.html`|

## 2　搜索到商品详情

### 2.1　搜索输入和结果页

|操作|前端变化与数据|证据|
|---|---|---|
|进入搜索层|输入框可显示提示词，候选项可点击。存在标签云控件，具体词条由运行时决定|SearchCommonLayerFragment、SearchTagCloudLayout|
|提交提示词或手输词|处理输入、提示文字和 ShadeQueryEntity，区分 shade 与 manual。可见空值判断及 Toast 分支，不能假定空输入必然提交|SearchCommonLayerFragment.onSearch|
|点候选项|可进入 search_result.html，候选点击携带 source、options 等上下文|同类 onItemClick|
|语音提交|识别词作为 search_key，search_met 为 voice，进入相同结果页|VoicePanelFragment.a|
|调整排序或继续浏览|结果页有排序栏和列表，控制器处理 sort、page、size、flip 等字段。方法中出现 20，未证实所有场景固定每页 20 条|SortBarRecyclerView、ResultListView、SearchRequestController.T|

**参数如何衔接**　搜索层用 `search_key` 表达目标词，`search_met` 表达提交方式。公共搜索层还出现 `source=10698`、`options=65535`、`q_search` 和 `query_zh`。结果控制器另有 `q`、`list_id` 和 `q_search`。前两项常量仅对应观察到的入口，不能推广到语音或所有搜索框。

### 2.2　商品详情与浮层

常规入口为 `goods.html?goods_id={商品ID}`。另有点击方法拼接 `&show_sku_selector=1`，表示进入详情时请求直接展示规格选择。下表为界面推定，各模块可按商品数据出现。

|区域|用户看到和能做的事|包内依据|
|---|---|---|
|主媒体区|查看商品主图或动态照片，进入大图浏览，可能叠加优惠券提示|GoodsBannerLivePhotoView、goods_photo_browse.html、GoodsGalleryCouponView|
|商品信息区|阅读名称、卖点，查看评价条目|GoodsNameView、GoodsSellPointListView、GoodsCommentItemView|
|拼团区|查看可参与的团，选择某一团后进入参团确认|group_list_popup、join_group_popup|
|辅助操作|展开更多操作、查看收藏后通知提示|more_pop、gallery_more_pop、fav_remind_open_notification_pop|
|规格区|查看规格标签，选择具体 SKU，带着购买方式进入结算|SkuLabelView、SkuNavigatorView、GoodsSkuServiceImpl|

拼团列表和参团确认是两个独立模板。二者共用 `goods_detail_lego_pages.html`，通过 `pageName` 和对应模板配置区分，均可见 `lego_type=v8`、`lego_minversion=6.91.0`。因此不能把“打开参团弹层”记成“参团成功”。关闭弹层后的滚动位置及系统返回键优先级未经实测。

## 3　规格、结算及订单回访

**购买过程**　商品详情 → 选择单买或拼团 → 确认具体规格 → 订单确认页。该顺序是根据参数依赖还原的典型路径，直接唤起规格层的入口可以缩短操作。

1. `GoodsSkuServiceImpl.a` 的不同重载中能看到读取商品 ID、SKU ID、批次号和 group_id 的操作。单买判断使用 `isSingle`。商品 ID 定位商品，SKU ID 定位所选规格。
2. 构造 `order_checkout.html` 时存在 `source_channel` 和附加参数集合 `getOcMap`。其中一条路径还检查历史拼团信息，并出现 `group_order_id`、`group_type`。团订单标识与商品的 group_id 应分开理解。
3. `OrderCheckoutSubscriber.onCreate` 匹配结算 URL，读取 `goods_id`、`sku_id`，记录 IMPR，页面编号 10004、元素编号 91816。这里能确认的是进入结算页，不能据此判断已经提交订单或付款。
4. 界面推定，结算页需要让用户核对所选商品和规格。地址、优惠、支付方式的实际排列及失败回退未从该订阅器得到验证。

|回访动作|路由及条件|
|---|---|
|查看全部订单|包内 show_all_order 对应 `orders.html?type=0&comment_tab=1&combine_orders=1&main_orders=1`，另见 type 1 至 5，状态和按钮顺序已在第 6.11 节逐项核对|
|查看具体订单|普通订单使用 `order.html?order_sn={订单号}`，合并订单另见 `transac_combine_order.html?parent_order_sn={父订单号}`|
|查看物流|`goods_express.html?tracking_number={运单号}`，同一方法还拼接 shipping_id、order_sn、goods_id、thumb_url、hide_address|
|联系商家|直播客服提示的 onKefuHintClick 中有 `chat_detail.html?biz_type=2&mall_id={店铺ID}`。点击目标是店铺会话，和打开 chat_list.html 的消息列表不同|

## 4　广告识别、曝光和点击

### 4.1　先区分三种信息

- **活动入口**有主题和落地链接。仅凭首页图标的 style 或 log_sn 无法认定是付费广告。
- **来源信息**记录用户从哪里进来。首页的 ad_source_params 与商品自身的 ad 字段处在不同层级。
- **商品广告**在已核实的关注店铺上新列表中，由 `qw2.c.a(IAd)` 判断。对象为空、getAd() 返回空引用或 JSON null 时返回否。其余情况返回是。该方法没有检查出价、广告文字或落地链接，空 JSON 对象也能通过此判断。

**标识外观**　`AdLogoStyle` 提供背景色、高度、右边距、上下边距及左上圆角。`AdTextStyle` 提供文字、颜色、字号、粗体和左内边距。说明标识外观可配置，无法确认每张广告卡的实际字样、固定位置，也不能用标识是否可见代替上述数据判断。

### 4.2　上新商品卡事件对照

证据来自 `app_favorite_mall.adapter.NewArrivalAdapter.track` 和内部点击监听器 `NewArrivalAdapter$a.onClick`。同一商品展示与点击分别记录。

|阶段|普通商品|广告商品|共同上下文|
|---|---|---|---|
|商品曝光|GENERAL_IMPR|GENERAL_IMPR_AD|page_el_sn=1935868、goods_id、idx、list_id，追加 ad、p_rec、p_search|
|有效点击|SEARCH_GOODS_CLICK|SEARCH_GOODS_CLICK_AD|page_el_sn=1935868、goods_id、idx，非空时附 tag_track_info，并追加 ad、p_rec、p_search|

事件名含 SEARCH，但此处调用来自关注店铺上新列表。通用 `GoodsTrackerDelegate.track` 也处理位置、商品、推荐及搜索上下文，并可合并视图追踪信息。不能因此假定搜索页和首页沿用上表的元素编号。曝光所需可见比例、停留时间、重复曝光去重及投放频次未查实。

### 4.3　点击后的完整分支

REA 反编译的上新卡监听器按以下顺序处理。

1. 从被点视图读取 tag。只有整数位置能继续查找商品。位置类型错误、查不到商品或 goods_id 为空，立即返回，后面的点击记录和跳转均不执行。即使存在 link_url，也要先通过商品 ID 检查。
2. 用点击位置减去适配器的 `m1()` 偏移得到 idx。收集商品和标签上下文，调用广告判定函数，按表中相应事件记录点击。
3. 若 link_url 非空，优先使用该链接，追加来源 23，交给 `RouterService.url2ForwardProps` 转换后携带事件参数打开，随后返回。
4. 若 link_url 为空，构造 Postcard，设置 page_from 为 23 和 goods_id，走商品详情打开方法。这里的兜底条件是链接为空，未看到链接打开失败后自动重试详情的分支。

**原始拼接细节**　反编译结果先根据原地址是否含问号追加 `&` 或 `?`，随后拼接自带前导符的 `&page_from=23`。因此传入路由转换前可能出现 `?&page_from=23` 或 `&&page_from=23`。转换后是否规范化未验证。

|商品数据|点击结果|
|---|---|
|有 ID、ad 有值、有链接|广告点击，按链接打开|
|有 ID、ad 有值、无链接|广告点击，打开商品详情|
|有 ID、ad 为空、有链接|普通点击，按链接打开|
|有 ID、ad 为空、无链接|普通点击，打开商品详情|
|无 ID，其他字段任意|提前返回|

这条路径中，广告字段决定记录哪种事件，链接字段决定去哪里。没有证据支持“广告必然打开外部网页”或“所有活动都算广告”。开屏和营销浮层的独立规则见第 5、7 节。按用户分配广告和付费排序规则尚未核实。

## 5　广告和营销组件的完整交互分支

本节补充第 4 节。区分四种可见对象很重要。图片右下角的广告字样属于商品卡，负反馈菜单盖在单张卡上，促销浮标由所在页面管理，倒计时浮窗另外有自己的关闭按钮。后三者可用于营销，仅凭组件名无法判断是否有付费投放。

以下用 `r/文件名.xml` 指 APK 内的布局。控件编号如 `059b` 省略公共前缀 `0x7f09`。尺寸是布局初值，运行时覆盖值优先。`GONE` 表示隐藏且不占空间，`INVISIBLE` 仍占位。

### 5.1　商品图上的广告字样

核验位置为 `xc.j.C/D/m/h/i`、`entity.Goods.hasAd` 及 `qw2.c.a`。以下适用于该图片组件。

|检查顺序|满足条件后的界面结果|
|---|---|
|重新绑定商品|先隐藏复用的旧标签，防止上一商品的广告字样残留|
|角标冲突|角标功能启用、cornerIcon 有非空 URL 且宽高均大于零时，优先保留角标，这套广告文字不显示|
|商品标记|两条路径均要求 need_ad_logo 为真。普通路径检查商品 ad 非空且非 JSON null。另一分支调用 hasAd，也接受 trackInfo 中有效的 ad|
|渲染条件|还要求该视图允许显示、存在 adLogo 和文字样式、文字内容非空。任一项不符，标签保持隐藏|
|放置|创建或复用 TextView，置于前层，取消字体额外留白。ConstraintLayout 下对齐图片 0bfc 的右边与底边，FrameLayout 下使用右下角对齐。首次挂载遇到其余父布局会提前返回|
|基础样式|字大小按 6 dp 设置，高 14 dp，右距 4 dp，底距 0。文字色和底色由样式提供，底色解析失败回退透明|
|扩展样式|读取字号、粗体、左右内边距、高度、背景色及左上圆角。定位还检查其他可见标记和商品特殊文字，不能统一按底距 0 绘制|

**点击与关闭。** 该方法只给标签设置外观及位置，未给文字绑定独立关闭动作。若标签被角标压制，商品仍可能走第 4 节的广告点击分支。反过来，若仅 trackInfo 有 ad，hasAd 可能为真，而只读 getAd 的点击判断可能为假。两处判据不能互换。

### 5.2　商品负反馈菜单如何覆盖卡片

布局 `r/A7.xml`、`r/vp.xml` 可与 `xc.c.Y1` 的控件编号对应。前者是圆角容器，后者是普通 FrameLayout。外框 0f32 初始 200 × 200 dp，内部有铺满的动画背景 0687、原因列表 148d 和默认隐藏的 12 × 12 dp 图标 1190。实际展示用卡片测量值。

1. **准备。** `ld.b.b` 按商品视图类型检查登记表。`ld.b.c` 收到卡片后，检查根容器是否为 FrameLayout、ConstraintLayout 或条件允许的 RelativeLayout。无法取到商品、换算出的商品序号小于零，均不展示。方法入口是卡片持有者，不能由此断言每个页面都由长按触发。
2. **定位。** 将卡片实测宽高分别减去两倍边距，在该卡片内部添加覆盖层。保存适配器位置和商品序号，前者供列表回调，后者供反馈记录。它不会在此步骤打开新页面。
3. **显示。** `xc.c.u2/d2` 将外框设为可见，背景同时执行横向和纵向缩放，从 0 到 2，持续 500 ms。缩放对象是背景，原因列表没有随之放大两倍。
4. **选项。** `T1` 首先组织商品、图片两类原因。两条实验分支对提示词是否为空的回退条件不同。品类原因存在才追加。“找相似”同时要求有链接及提示词。文案跟随模型，不能保证四项齐全。
5. **自动收起。** `ie.a.x/X` 读取 `ab_ui_component_dislike_auto_close_7950`，缺省为 0。只有大于 0 时，`ld.b.c` 才启动 `v2`，同时该模式允许显示 1190。重复安排前先取消旧任务，到时调用 `r2`。500 ms 是背景动画时长，不能拿来当自动关闭时长。

|用户动作或回调|界面变化|路由或后续处理|
|---|---|---|
|点击已绑定的外层、列表本体或第三个已登记视图|`xc.c.onClick` 进入 r2，撤销待执行的自动关闭任务、复位动画并将覆盖层从父容器移除|不提交原因。子项有自己的回调，不能把列表本体点击等同于选择原因|
|普通菜单选择带链接项|先记录动作，调用路由后收起菜单|`xc.c.z` 检查链接是否包含 goods_id，缺少时按有无问号补入当前商品 ID。已有该字段时保留原值|
|普通菜单选择无链接项|按原因类型记录，交给 V1|缺商品、来源、原因或列表回调会返回。登录条件不满足时转入登录处理。特定开关下的类型 2 且卡片标记为 1 时走另一处理分支|
|普通成功回调 X1|先收起覆盖层，再通知列表|传回适配器位置、通用成功提示和商品。是否移除列表数据由接收方决定|
|搜索菜单类型 -1000|执行本地动作 a 并收起|不进入普通原因提交。该类型的屏幕文字尚未确认|
|搜索菜单其他类型|`rg0.c.x2` 记录元素 6099553，再检查登录及上下文|传递商品 ID、序号、原因、p_search 与 is_ad。普通商品也能走这套流程|
|搜索反馈成功|`K2` 关闭菜单并通知列表|优先采用原因对应的非空提示，其次是响应 toast，最后是内置成功提示|
|搜索反馈收到错误响应|上下文有效时仍以空字符串进入 K2|可能显示默认提示，因此看到提示不能证明服务端处理成功|
|搜索反馈发生传输异常|`rg0.c$b.onFailure` 交给列表的 a0 回调，附带网络异常提示|该方法本身没有调用 K2，不能断言与正常成功一样移除商品|

**关闭范围。** `r2` 移除的是反馈覆盖层。后续是否删除单张商品、持久屏蔽某类商品或减少广告频次，需要分别核实列表接收方与线上策略。没有证据表明关闭一次就会关闭整页广告。

### 5.3　首页和个人中心的促销浮标

|阶段|首页 PromotionFloatingViewTemplate|个人中心同名模板|
|---|---|---|
|创建|加载布局资源 0x7f0c01cf，将视图、模型和回调交给首页宿主 di|没有视图时直接 dismiss。有视图且宿主是 PersonalFragment 时调用 ij 绑定|
|展示|宿主回调把统计扩展信息合入 ShowModel 后执行 show|绑定回调由内部类 a.run 发起 show|
|点击|先做快速点击检查，模型类型正确且 page_url 非空才继续。记录 PROMOTION_OVERFLOW_CLICK，元素 99680，区域 floating_window，附内容 ID、跳转链接及来源内容 ID，随后转交 ForwardModel|内部类 b.onClick 检查目标字段非 null，附 refer_content_id 后转交 ForwardModel|
|数据变化|onPopupEntityUpdate 重新解析模型，校验有效时调用宿主 Gb 更新，解析为空或校验失败时调用宿主 f 清理|本页另有自己的更新回调，不能套用首页校验规则|
|隐藏和终止|setTemplateVisible 只转发可见性。realDismiss 调用宿主 f，再切换到 DISMISSED|开关允许、当前正在显示且宿主正确时先调用 PersonalFragment.j，随后执行父类关闭|

浮标主体点击与手动关闭是分开的操作。上述主体监听器未直接调用 realDismiss，不能假定从活动页返回时浮标必然消失。

### 5.4　倒计时浮窗的定位、点击和关闭

证据为 `popup.template.common.CommonCountDownFloatHighLayerFragment` 及内部类 a、b，布局 `r/4M.xml`。整屏 RelativeLayout 用来定位小窗，实际浮窗 1191 在 XML 中为 50 × 60 dp，创建时再用模型覆盖宽高。内部由整块图片 0a47、富文本 05d5、倒计时 061a 和关闭区 059b 组成。关闭区 20 × 20 dp，内部 SVG 图标 088a 为 16 × 16 dp。

|quadrant 首值|锚点|未提供有效偏移时|
|---|---|---|
|1|右上|距右 10 dp，距上 144 dp|
|2|左上|距左 10 dp，距上 144 dp|
|3|左下|距左 10 dp，距下 144 dp|
|4 或数组为空|右下|距右 10 dp，距下 144 dp|
|其他值|隐藏浮窗容器|不自动改到右下角|

- **内容准备**　横纵偏移分别以 -1 表示采用缺省值。富文本为空就隐藏文字区。有内容时解析图文样式。计时文字颜色和底距可配置。展示前先停止旧计时，再以 1000 ms 为间隔更新。
- **真正显示**　图片就绪时，若先前未成功显示，创建 ShowOptions，设置 overlayNavigationBar 为 0，请求显示并保存结果。不能把创建视图当成已经曝光。
- **点主图**　目标为空则清除图片监听。目标非空才绑定点击，通过快速点击检查后将目标包装为 ForwardModel。没有看到在该监听器里强制关闭浮窗。
- **点关闭区**　配置允许才显示 059b，并给整个区域绑定点击。点按发出 CompleteModel(5)。不允许时整个区域为 GONE，图标也没有独立点击入口。
- **到期**　目标时间已不晚于当前秒数时调用错误关闭，编号 630600。正常倒计时走到终点则回调 CompleteModel(0)。两条终止路径含义不同。
- **加载失败**　图片异常调用 dismissWithError，编号 630600，原因为 loadImageFailed。该回调没有安排固定间隔重试。
- **动态更新**　收到 onPopupModelUpdate 时重新解析 data，再绑定关闭区、标题、图片点击和计时器。定位逻辑在 onViewCreated 中，更新回调未重新执行全部定位步骤。

### 5.5　首页弹窗筛选与系统返回

`HomeFragment.supportPopup` 在实验开启时明确允许弹窗，否则读取父类结果。`checkLoadPopups` 调用父类检查。`app_home.pupup.a.b` 读取 filterList，并核对 showTabIds、showIds、当前频道 tabId、id 和 ALL。存在 LOAD_NOW 与 LOAD_LATER 两种结果。缺频道或配置时存在立即加载分支。允许加载仍需通过后续展示检查。

`PopupManager.checkPopupAndShow` 收到触发类型后检查候选列表，空列表或处理异常返回 false。方法 i 逐项筛选，可以移除被过滤的候选。`PDDPopupManager.onBackPressed` 只有在 autoDetain 开启且管理器存在时才请求类型 2 的检查，返回值由管理器决定。即使具备返回挽留能力，也不能推断每次返回都会弹窗。

|通用模板状态|按系统返回键的处理，见 popup.template.base.e.onBackPressed|
|---|---|
|宿主未就绪|返回 false，交还外层|
|displayType 为 1|须处于展示中且根视图可见，才可能交给模板。模板未接管时不强制关闭|
|其余类型正在加载|策略不允许接管时返回 false。允许时检查 disableBackTimeWhenLoading。保护时间内消费返回但保留弹窗，超时或未设置保护期则 dismiss(-3)|
|其余类型已经展示|模板处理成功时累计处理次数，否则 dismiss(-3)。两种均消费返回|
|既未加载也未展示|交还外层|

### 5.6　启动画面与“跳过”按钮的证据边界

`r/RA.xml` 为全屏 RelativeLayout。主图 0d65 铺满可用区域，底部预留 154 dp。第二张图 0c09 为 220 × 60 dp，水平居中、底距 100 dp。右下角有 PddSplashTextView 1db0，60 × 30 dp，右距 18 dp、底距 66 dp，初始为 INVISIBLE。进一步对照 MainFrameActivity.s0 和内部监听器 b，已确认它是开屏“跳过”控件。展示条件与点击行为详见第 7 节。上节倒计时浮窗的 1 秒更新间隔和关闭码不能移用到开屏。

### 5.7　补核浮标时间窗和红包弹层

首页 `ec0.a.checkValid` 使用设备当前毫秒时间。生效条件为 `show_start_time ≤ 当前时间 < show_end_time`，并且 image_url 非空。开始时刻包含在内，结束时刻排除。检查发生在模型校验时，不能据此推出客户端一定在结束的那一毫秒主动关闭。page_url 不参与这项检查，故存在素材有效但点按不跳转的情况。

关注店铺模块还含 `RedPacketDialogImpl`。它声明透明全屏窗口，允许取消。内部点击监听 a 和 b 都调用 dismiss，监听 c 将图片换成帧动画并启动，记下当前时间加 1000 ms，监听 d 未见有效业务动作。onStop 也会关闭。此处反编译的视图绑定方法 f 在加载子布局后出现 `throw null`，没有核实可用的上游触发点。不能把这套残留实现当作必弹红包，也不能把加 1000 ms 解读为一秒后自动领奖。

## 6　逐页布局与控件操作

本章把布局与事件分开核对。布局名称是 APK 内部路径，控件编号只在相应页面内解释。同一编号在不同页面可以执行不同动作。下文“交给监听器”表示已经核实点击接收者，但最终目标由调用页面决定。

### 6.1　底部导航与首页入口

`HomeDataUtil.getDefaultTabs` 明确按以下顺序添加五个默认项，每个项包含普通图和选中图。此处补充第 1.1 节，角标组和底部实际配置不是同一张表。

|默认位置|按钮|默认目标|组参数 / 元素编号|
|---|---|---|---|
|1|首页|index.html|0 / 99873|
|2，构建条件为真|关注|psnl_mall_collection.html?from_home_page=2&nav_title=关注，原值按 URL 编码|7 / 2163402|
|2，构建条件为假|直播入口|pdd_live_tab_list.html?page_from=500001|9 / 3660460|
|3|分类|classification.html|5 / 99869|
|4|消息|chat_list.html|3 / 99868|
|5|个人中心|personal.html|4 / 99870|

第二位两条配置互斥。分类在角标文件中是 2，这里构造参数为 5，应按各自数据源解释。另有 `gc0.a$a.onClick` 先记录 97600，再发送 HOME_PAGE_SWITCH_TAG，携带 page=home、group=1、link=recommended.html。它请求主页切换标签，不能由此把推荐强行插入默认五项。

### 6.2　首页搜索、活动区和推荐流

|区域或按钮|触发及可见变化|下一步|
|---|---|---|
|顶部搜索框|HomeFragment.onClick 区分搜索容器与相机热区。点击文本区域通过防连点后进入 R。pj 从 1698 标签取选中的提示词|带上 hot_query_response、可用的 opt_user_tags 和来源 index，由 gh0.o.c 以 search 类型打开搜索页。搜索配置对象缺失时返回|
|相机图标及其外围热区|两个视图进入同一动作。快速点击实验开启时对图片入口使用 1000 ms 防连点，搜索框另行判断|MainSearchEntranceLayout.t 记录 294115，交给图片搜索入口。Activity 为空则结束。无法由此断言会直接打开摄像头还是先展示选择页|
|语音 09b2|布局 A9 的外层高 46 dp，内框 38 dp，包含 15 dp 图片及文字。双列首页首次点击查找语音服务，后续复用|调用语音面板 show，记录 10345081。点按本身不提交关键词|
|普通快捷图标|读取 QuickEntrance，分别记录展示索引 idx 和数组索引 icon_idx，使用图标自身的 url 构造跳转参数|调用路由后记下提示时间。若存在点击态图片且尚未切换，先更新状态，再于 500 ms 后刷新对应位置|
|折叠图标|QuickEntranceCollapse 直接进入 M0。根据 containHomeIcons 选择完整列表或折叠图标列表，组装标题和条目|加载 pdd_home_quick_entrance_pop 浮层，加载提示延迟 500 ms，记录 7866805。此分支不会继续执行普通图标跳转|
|列表到底|DefaultHomeFragmentDouble.onLoadMore 先检查是否阻止加载，再读适配器 hasMorePage|没有更多内容时返回。允许时调用 Vj 继续加载，首次还记录起始时间|
|回顶 0969|r0 在满足条件时调用 Ij 将 ProductListView 平滑滚到顶部，记录 7756018|另有刷新开关，允许时以来源 29 调度刷新。回顶与重新请求数据可以分开发生|
|系统返回|父类先处理。关闭自动刷新设置生效时可直接返回 false。其余情况下检查首页内部动作，再委托当前频道|当前频道可能消费本次返回，不能一律理解为退出应用|

### 6.3　分类页与分类商品列表

`r/wy.xml` 为 FrameLayout 根容器，含 CustomViewPager、覆盖层、40 dp 标签栏、0.5 dp 分隔线、40 dp 操作区、延迟加载的 ViewStub 和 ErrorStateView。`r/vQ.xml` 还能看到 40 dp 标题、InnerListView 与箭头区域。展开内容覆盖当前页，分类商品内容在分页容器中切换。

- **展开或收起 16cf**　`CategoryFragment.onClick` 在特定配置下进入 g，按需从 019c 创建面板。普通分支根据当前状态进入 b 或 r。r 使用 048f 列表、当前选中位置和参数 4 初始化适配器。缺数据或标签栏时不会填充列表。
- **选择展开项**　`Zi` 先调用 b 收起，再按下标找标签。标签存在才调用选中操作。收起过程中带动画和重入保护。
- **关闭 11f4**　若替代面板存在且处于开启状态，调用该面板 k。否则进入普通收起路径。
- **操作区 10cd**　转交 sp0.f.d，带当前分页容器、optID、optType 等分类上下文。尚未证实最终目标，保留控件编号。
- **分类商品回顶 0969**　`OperationProductsFragment` 通过快速点击检查后记录 4246898、opt_id、opt_type、opt_name，将列表直接定位至第 0 项并隐藏回顶控件。这里没有首页来源 29 的刷新步骤。

### 6.4　搜索输入、候选词、历史记录

**输入布局。** `r/Ni.xml` 包含键盘感知容器、SearchDecoratedBoard、InputSearchBarView、两组可滚动区域、延迟加载位和底部附加容器。`r/ML.xml` 和 `r/MM.xml` 是两种搜索条结构，均可见拖动编辑框、类型文字、7 dp 箭头、16 dp 分隔、动作图标、文字按钮和 0.5 dp 细线。ML 另有 36 dp 图像位。不能把两个版本的图标合并为一条搜索栏。

|操作|具体分支与结果|
|---|---|
|返回 163a|SearchBarView.k 检查返回视图及监听器，调用 onBackClick。SearchInputFragment 自身另有 yk(true) 检查，内部状态已处理时消费返回|
|删除输入|SearchBarView.m 调用 onDeleteSearchClick，清除当前输入和清空历史是两条独立路径|
|提交 163c|n(1) 转 o(1,4)，把当前搜索文本和两个动作参数交给 onSearch，后续见第 2.1 节|
|商品或店铺 1592|InputSearchBarView 记录 3661556，默认选项含 goods，允许店铺搜索才追加 mall。锚点文字控件缺失时不展示菜单|
|图片入口 09d6|公共搜索层通过防连点后记录 294115，以来源 10698 调起图片搜索。与首页来源不同|
|点候选词|SearchCommonLayerFragment.onItemClick 把来源和 options=65535 放进参数，以 search_result.html 打开结果页|
|清空历史 0118|BaseSearchHistoryFragment 仅在模型存在时调用 clear。该回调未创建新的结果页|

### 6.5　搜索结果与筛选面板

`r/Ow.xml` 中的 SearchResultBarView 包含水平滚动容器及内部线性布局，旁边是类型选择区和两个独立图标。`r/Ov.xml` 的 SearchInnerFilterPanel 有两组滚动容器，分别包裹 RecyclerView 与 NoPressStateDelayRecyclerView，其中一组初值高 421 dp。另有 8 dp 辅助区域及附加内容位。`r/NB.xml` 对应外露筛选条，`r/ND.xml` 对应筛选项。

|操作|结果|
|---|---|
|09d6|交给外部监听器 B，没有监听器则返回。该类不自行决定落地页|
|09b6|记录 3309344，x(true) 经 y 进入 z。未传文本时重新组合输入内容，通知 refresh_sug_data，再由已挂载的结果组件 w0 处理|
|1592|记录 3307794，弹出 goods 或 goods 加 mall 的选项。搜索结果页和输入页的同一控件使用不同记录编号|
|负反馈|搜索专用菜单采用第 5.2 节 rg0.c 分支，不能照搬普通菜单的链接优先规则|
|返回|NewSearchFragment 先问可见的结果子页 n0。若其返回真，停留在搜索容器内。之后才检查内部页面状态并决定上交返回|

筛选面板结构已核实，具体选项名称、默认选中项及是否即时提交依赖数据和监听器。仅由 RecyclerView 数量无法确定价格区间或品牌列表的固定排列。

### 6.6　商品详情、图集和底部导航

**详情主体。** `r/YE.xml` 的主层是 GoodsDetailSmartProductListView，外围包含独立内容容器、多个 include、按需加载的 ViewStub、错误态以及嵌套覆盖层。`r/ZT.xml` 可见 GoodsFlexibleViewPager、图像位和纵向文字。`r/ZE.xml` 的 NavigationView 将店铺、收藏、客服依次放在同一线性布局，另一个区域保留两个按需加载的操作位。右侧不能固定写成所有商品都同时展示两颗购买按钮。

|按钮|操作逻辑|跳转或原地变化|
|---|---|---|
|店铺|NavigationIconMall.x 先防连点，商品模型或店铺资料为空时返回。读取 mallShowType、pddRoute、mallId，记录 bottom_bar 和 525532|将商品 ID、店铺路由、店铺 ID、来源元素交给 ul1.b.c，实际地址由数据决定|
|收藏|NavigationIconFav.onClick 先防连点，模型存在才调用 g，缺模型时记录错误|这里没有直接打开收藏列表，也不能由点击推定收藏已成功|
|客服 1069|NavigationIconService.v 要求已绑定详情宿主。主入口记录 99813、customer_service 和 show_service_tip=false|携带商品模型、可用的店铺资料及上下文交给 q3.e。其他触发视图可用整数 tag 指定记录编号|
|系统返回|ProductDetailFragment 先让长视频管理器处理，再检查页面内部组件。内部已处理则提前返回|特定条件下容器以 300 ms 向下移出。最后发送主动退出商详消息并交父类处理|

**图集。** `r/Ym.xml` 中 DragLayout 包裹 GoodsCustomViewPager，外层另有图标和文字操作区、两条横向列表、优惠券视图和底部文字区。`r/LK.xml` 是另一种包含拖动翻页、78 dp 容器和 48 dp 操作行的布局。不能把两个文件当成同时出现的组件。

- `GoodsPhotoBrowseFragment` 的 09c2 通过防连点后调用 m，最终 finish 当前浏览页。
- 另一操作视图在模型存在时记录 4693063、页面 10014 和当前商品 ID，随后委托模型 c。最终目标尚未核实。
- 长按要求 Activity 可用且模型允许。满足时调用 cj，传入当前媒体相关数据。回调最后返回 false，不能保证独占这次手势，也不能据此断言一定保存了图片。

### 6.7　规格选择与数量编辑

`r/P0.xml` 可分为顶部 130 dp 留白、40 dp 操作行、1 dp 分隔、商品摘要、规格滚动区和底部动作区。摘要含 84 dp 高圆角图、文字、数量编辑器。规格区为 NestedScrollView 包裹线性布局与 RecyclerView，末端留 87 dp 空白。24 dp ViewSwitcher 与多个 include 位于滚动容器外。P1、Qa 是不同组合，含额外覆盖容器和图片位。

`r/wl.xml` 的数量条从左到右是减号图片、间隔、数量文字、可编辑输入框、间隔、加号图片。数值控件及两侧图片高 25 dp。文字和编辑框是两个视图，不能当作两份独立数量。

|动作|判断及处理，见 sku.view.GoodsNumberLayoutN|
|---|---|
|点减号 0c7a|无外部监听或 canTap 允许时才响应，通知操作开始，尝试当前值减一|
|点加号 0cd3|使用同一判断，尝试当前值加一|
|低于下限|普通点击分支调用 onMinusBanned，将值校正回最小值，返回 false|
|高于上限|调用 onPlusBanned，将值校正回最大值，返回 false|
|上下限矛盾|最小值大于最大值时直接返回 false|
|合法值|更新边界并交给 w 写入值。到达边界会更新对应图标或背景|
|手动编辑 06e1|输入框与只读文字 1bd4 分离，处理过程会检查焦点与光标。具体提交时机未从加减按钮回调确定|

加减按钮本身不打开结算页。确认购买仍需第 3 节的商品、具体 SKU 和购买方式。库存上限不能写死成固定件数。

### 6.8　拍照搜商品与图片结果

`r/EX.xml` 包含两处 CaptureSurfaceView、图像层、拍摄提示、操作图标、AlbumBottomSheet 相册抽屉和 CodeJumpTipsView。两处预览控件不代表同时开启两个相机。`r/EV.xml` 的结果区以 ImageSearchNestedScrollContainer 联动原图、识别区域与结果列表。另有 56 dp 横向列表、40 dp 标签栏和 40 dp 列表。

|控件|按下后的动作|
|---|---|
|09c2 或 0ae3|ImageSearchFragmentV4 记录 1934656，确认页面仍挂载后调用 Activity.onBackPressed|
|09d9|记录 1934664。Ij 根据准备状态进入 Yj(0) 或相机控制器 i0、j0。控制器不存在时停止|
|1a5a 或 0b9d|转给同一个组件 g，未能确认实际文案|
|相册 1ed5 或 1c8e|进入 V0，检查功能状态、宿主已恢复且没有结束。未满足时不继续|
|相册 1c8f|第一组数据存在时记录 10593659，更新当前组、标题和图片列表|
|相册 1c92|第二组可用时记录 10593566，切换数据源并重新绘制。两个组名不宜写死|
|结果 0969|ImageSearchResultTabFragment.m2 先定位第 12 项，再平滑滚到第 0 项，隐藏回顶入口。第 12 项是滚动中间点|

### 6.9　店铺首页、店内搜索与合单区

`r/1q.xml` 从外到内为 MallRootFrameLayout、可展开的第二层容器、下拉刷新容器、嵌套滚动容器。头部有 MallHeaderRecyclerView 和 8 dp 间隔。主体有 StickyTabLayout、MallDisableSlideViewPage 以及列表容器。外层还预留 39 dp 吸顶栏、45 dp 附加区域、MallCombinedOrderView 和错误页。`r/1r.xml` 标题结构有 36 dp 与 20 dp 两种圆角图位置，另有 26 dp 图文区及 22 dp 图标。`r/1s.xml` 是更紧凑的标题结构。

|入口|行为与条件|
|---|---|
|回顶 11cd|MallFragment.onClick 调用 onGo2Top，不创建新页|
|搜索 11b7|先 pm 检查当前 mall_goods 标签状态，符合条件时保存对应数据。再由 o2 记录 header 区 98613，Ik 建立 mall_search_result.html，类型 pdd_mall_search|
|搜索上下文|从店铺商品标签提取优惠提示，携带 mall_id、coupons、from_full_back、isMemberCoupon、oc_promotion_tag 等。与全站 search_result.html 分离|
|返回 0f31|调用店铺 onBack|
|分享 0d48|调用店铺 onShare，最终分享目标由后续组件决定|
|系统返回|若有自定义接管者，优先交给它。否则检查当前标签属性和合单视图状态，满足时先调用 D 并消费返回。其余情况执行页面清理，再交父类|

`r/GN.xml` 的店铺搜索布局含 44 dp 标题栏、可吸顶容器、RecyclerView、加载占位、错误态和合单区。`r/GO.xml` 含 40 dp 标签栏、商品列表及分页容器。包内同时注册 mall_search_result.html 与 mall_new_search_result.html，不能默认每次都走新版。

### 6.10　关注、上新和商品收藏

- **关注入口。** 底部入口使用 from_home_page=2。个人中心店铺收藏入口使用 `psnl_mall_collection.html?from_self_center=1`。同一落地页可以区分两个来源。
- **上新标题。** `FavArrTitleBar` 只有匹配 0f31 且回调存在时才执行 onBack。商品卡的广告与普通点击规则见第 4 节。
- **上新回顶。** `FavoriteMallNewArrivalFragment` 点击 0969，通过快速点击检查后调用 smoothScrollToTop，传入参数 9 并隐藏回顶视图。系统返回时，在布局管理器和首个可见条目都能找到的情况下，保存首项位置和顶部偏移，再上交返回。
- **商品收藏。** `r/BU.xml` 有 44 dp 顶部区、ExtendProductListView、54 dp 操作区、多个覆盖容器、延迟加载位和错误态。BH 资源含限高列表和 130 dp 图文区。`FavListNewFragment.onBackPressed` 先检查内部状态，然后优先询问 05f2 子页，其次 05f1。特定模式下会模拟点击现有控件并留在本页，最后才可能上交返回。

### 6.11　个人中心和订单快捷区

`r/JX.xml` 的主层为 SpringListView，多处 ViewStub 按需填充，其中一处高度为 46 dp。`r/Kq.xml` 的 OrderItemView 在 12 dp 间隔下放置 42 dp 标题行，标题行含文字、图片、箭头及附加容器。下一行连续包含五个子项，末尾留 6 dp 间距。全部订单入口在标题区。

**订单按钮。** 经 `o22.c.c` 中的配置名称和目标再次核对，补齐第 3 节的状态对应关系。地址均为 `orders.html?type={值}&comment_tab=1&combine_orders=1&main_orders=1`。

|位置|按钮|type|元素编号|
|---|---|---|---|
|标题区|全部订单|0|99994|
|第 1 项|待付款|1|99999|
|第 2 项|待拼单|5|99998|
|第 3 项|待发货|2|99997|
|第 4 项|待收货|3|99996|
|第 5 项|待评价|4|99995|

`OrderItemView$a.onClick` 对位置 5 单独记录全部订单。其他位置取 IconConfig，按 name 更新本地提示并记录 badge_num。这里的位置 5 和路由 type=5 含义不同。

**个人工具区。** 内置目标由 `PersonalConstant` 和 `o22.c.c` 提供。ts 表示构造时的设备毫秒时间。

|按钮|目标|元素编号|
|---|---|---|
|优惠券|coupons.html?ts={ts}|99992|
|商品收藏|transac_batch_list.html?favorite_type=0&ts={ts}|99991|
|店铺收藏|psnl_mall_collection.html?from_self_center=1|94926|
|足迹|footprint.html?ts={ts}|99989|
|售后|complaint_list.html?ts={ts}|99990|
|收货地址|addresses.html|99985|
|客服|self_service.html|99982|
|设置|setting.html|99984|

`UserInfoItemView.onClick` 在前五个位置逐个匹配视图 ID。命中后先记录点击。如果有额外登录场景且用户未登录，先保存原目标，再以请求码 1000 打开 `login.html?login_scene={场景}`。正常路径对非空地址追加 needs_login=1。优惠券还会按名称找到对应提示组件并更新。存在宿主时另安排 1000 ms 后的界面任务，跳转本身没有等待这一秒。

### 6.12　订单列表、订单内搜索与物流

**列表结构。** `r/Jk.xml` 含 44 dp TabLayout 17bd、OrderViewPager 12a9、54 dp 的 02ef 容器及其中 38 dp 操作区、16 dp 图片。`r/Jl.xml` 为另一组合，含 40 dp OrderTabLayout、OrderProductListView、分页容器和错误态。订单状态由入口参数选择，不能按横向位置直接推算 type。

|用户操作|处理结果|
|---|---|
|标题返回|OrderListFragment 内部类 d 调用 onBack，转交 Activity.onBackPressed|
|订单搜索|内部类 e 实际调用名为 onShare 的方法，方法打开 `transac_orders_search_results.html?main_orders={来源值}`，将前后场切换动画设为 0。此处不能按方法名解读为分享|
|内部类 f、g 对应操作|f 将订单视图模型布尔值置真。g 经状态检查后置假并调用模型 r。两者未核实屏幕文字|
|评分选择|`r/Jw.xml` 的 49 dp 外层包含 41 dp 内容行。OrderScoreSelectView 被点击时把该项绑定的整数交给 accept 回调，未在此方法直接提交评价|
|物流返回|ExpressMapFragmentWithWeb 先发送 express_back_message。条件满足时依次优先处理两个浮层中的一个，执行 dismiss 后消费返回。若没有浮层但额外面板可见，则隐藏面板。否则交父类|

**订单搜索页。** `r/Jm.xml` 有订单商品列表、两处细分隔、独立内容区和错误状态。以下按 OrderSearchFragment 的监听器列出。

- e 使输入光标和相关操作区可见，进入编辑状态。g 要求页面仍挂载才调用返回。h 将列表定位到第 0 项。
- i 读取并整理关键词，执行 wj，记录 387317。空词只显示关键词不能为空的提示。有效词显示加载状态、保存关键词、刷新历史适配器、触发下拉刷新逻辑，随后收键盘并隐藏光标。
- j 要求历史列表非空且下标合法。取出历史词回填输入框，再模拟点击提交控件。因此点击历史词会立即发起搜索。
- k 记录 82976 和当前词，调用历史模型 a。与选择某条历史的分支不同。

**物流页。** `r/Bg.xml` 的 SlidingUpPanelLayout 包含底层内容和可滑动列表，外部另有错误态、24 dp 图标、44 dp 文字和比例图片。`goods_express.html` 在注册表中有三个类型别名，均指向 ExpressMapFragmentWithWeb。

### 6.13　确认订单、网页说明层与地址选择

`r/OW.xml` 是包内的 CheckoutFrameLayout 布局样本。上方留 130 dp，包含 100 dp 图像位。中部 CoordinatorLayout 联动 AppBarLayout、多个独立区块和 RecyclerView。底部存在两处 42 dp 引用、49 dp 文字操作区、49 dp RichCheckView、错误视图及 24 dp ViewSwitcher。这里只确认组件层级，无法仅凭该 XML 将所有订单确认页绑定到这一布局。

**说明层。** `SkuCheckoutWebDialogFragment.Yi` 分别编码 url 和 title，打开 `checkout_web_dialog.html?url={编码目标}&title={编码标题}`，activity_style_ 为 1。PR 布局含空白区、48 dp 标题、0.5 dp 分隔、图标及内容容器。07a2 高度按屏高的 70% 取整后减 14 像素。0032 与 2046 均可触发关闭。通过防连点后，窗口透明度由 1 变为 0，内容沿 Y 轴移至一屏高度，均为 300 ms。位移动画结束调用 finish。

**地址页。** `addresses.html` 注册给 AddressLegoFragment，vt 布局仅提供外壳和动态内容容器。返回时 k 遍历地址，优先找 selected_address_id 匹配项，没有选中对象时回退已识别的默认地址。返回数据含 selected_address_id、result、address 和 select_address，页面已挂载且宿主为 Activity 时设置结果码 0。随后调用 c 并消费返回。该步骤不等于修改默认地址。新增、删除及编辑表单具体控件由动态内容决定。

### 6.14　消息列表、商家会话和语音输入

**消息页。** `ChatTabFragment` 优先使用预加载视图，取不到时加载布局，再设置页面标题。登录与未登录均使用 ConversationPageFragment，分别由 dj、ej 提供不同参数。x9 是关联的条目资源，可见 42 dp 头像、多个标题与摘要文字、16 dp 小图及 GIF 位，另有嵌套图标区域。它不能代表整个会话页面。启用返回刷新实验且子页存在时，距上次处理超过 2500 ms 才尝试 ij。子页返回真则消费本次返回，否则更新时间后交父类。

**会话底部。** `r/wI.xml` 的 ChatBottomContainer 含 224 dp 分页区、20 dp 指示器容器、8 dp 图像、ChatCustomerViewPager 和 224 dp 延迟加载位。`r/zE.xml` 的语音区高 224 dp，含 1 dp 分隔、文字、110 dp 辅助区域、图片及两块 72 dp 文字区域。

|交互|动作与回退|
|---|---|
|展开或收起输入组件|输入组件识别 quit_page_inputPanel_showing、hide_keyboard_only_event、event_page_slide 等独立事件。仅收键盘和退出整个输入面板是不同操作|
|图片快捷项|支持追加、插到头部、移除三种事件。刷新顶部操作列表还可通知消息流滚到底部|
|按下语音键|ChatVoiceInputPanel.L 先检查网络，不可用则提示并消费触摸。允许录入时检查录音授权，缺少权限先请求，具备权限才调用 Y|
|松开语音键|在对应状态允许时调用 Z。该回调不能单独证明消息已经发送|
|会话系统返回|BaseMallChatFragment 先发 quit_page_multiselect_showing，未处理再发 quit_page_inputPanel_showing。两者均未接管才交父类。多选与输入面板同时存在时优先退出多选|

### 6.15　登录、设置与退出提示

`LoginFragment.onClick` 先检查防连点及页面挂载状态。以下保留未确认文字的控件编号。

|编号|操作|
|---|---|
|1e4f|记录 505610，进入 r。可按配置组织通道集合 1、7 或 1、4、7，并注册选择回调，未将数字推定为某个第三方平台|
|1e5b|记录 505683，委托登录控制器 i2|
|196d|记录 505425，设置主动返回标记、通知控制器，再交 Activity 返回|
|1d76|记录 519178，设置主动返回标记并返回|
|09f5|记录 505682，创建 PICCDialog。Activity 正在结束时不显示|

登录页部分入口会启用二次返回。距离上次按键大于 2000 ms 时显示再次返回退出的提示并记时。窗口内再按且宿主可用时，将任务移到后台。主动返回分支不一定进入该检查。

`r/OR.xml` 的设置页含标题引用、NestedScrollView、纵向列表和 56 dp 文字操作区。OS 的 SettingItemView 还包含 RecyclerView 和 56 dp 文字项。`SettingFragment.onClick` 中 0f31 交给系统返回，1ba9 打开 pdd_network_diagnose.html。1b53 记录 1296326，再检查退出建议配置。存在弹层链接时优先加载 logout_pop_up_link，加载提示延迟 500 ms。否则若有建议页地址则跳转。再无链接时按 style 1 或 0 调用不同本地处理。点击入口本身不代表已退出登录。

### 6.16　直播页与独立浮层

直播入口的 `r/11.xml` 和 `r/1U.xml` 包含 LiveTabViewPager、48 dp 标签栏、32 dp 与多个 44 dp 图片热区、包含 21 dp 图标和文字的卡片、两个 FrameLayout 及延迟加载位。LiveTabFragment.onBackPressed 会依次尝试当前子组件和浮层的返回处理，部分模式直接上交父类。具体直播间的关注、礼物、购物袋等控件不应按标题栏图片的数量猜测。

`common_float_highlayer.html` 和 `common_countdown_float_highlayer.html` 是独立模板。普通浮层也可按模型显示或隐藏关闭区，手动完成码为 5，主图点击传递 ForwardModel。`direct_jump_highlayer.html` 则由 JumpDirectHighLayerFragment 创建基础 View，解析成功以完成码 3 和模型 URL 交回宿主，模型为空以 0 完成。它不要求用户再点主图。

## 7　开屏广告从启动到退出的完整路径

本节进一步追踪 `MainFrameActivity`、`splash.a`、`jo2.a` 与 `SplashConfig`。已确认 1db0 的文案和点击监听。以下按一次启动中实际检查的先后说明。

### 7.1　什么时候会尝试展示

1. **进入启动页。** MainFrameActivity.onCreate 将启动场景记为 1 或 2。部分构建先让市场活动组件处理对话框，若被接管，后续 r0 等待回调。场景数值未直接标成冷启动或热启动。
2. **读取本地限制。** jo2.a.h 通过 splash.a.o → u 检查展示记录与缓存。若不具备本次展示条件，仍可异步更新材料，但当前启动进入后续流程。异步任务有立即调度及延迟 700 ms 两条路径。这个延迟不属于广告播放时长。
3. **查缓存有效期。** 遍历缓存的 splash_list，找第一项满足 `start_time ≤ 设备当前毫秒时间 < end_time` 的配置，保存为候选。无可用配置、列表为空或没有匹配时间窗时，本地检查不通过。
4. **等待本次结果。** splash.a.e 使用超时任务，普通分支为 1000 ms，特定构建和实验分支使用另一个默认加载超时常量。响应处理还比对 valid_splash_id 与候选 ID。不能把本地首个时间有效的条目直接视为最终素材。
5. **校验资源。** 常规路径要求 show_duration 大于 0、resource_url 非空且主图文件可取得。启用按钮区域且提供 btnImgUrl 时，按钮文件也必须可取得。另有同一 ID、素材 URL 已变、新素材不可用而旧素材仍可用时复用旧配置的分支。
6. **匹配场景。** splash.a.n 检查 show_rule 与启动场景按位相与的结果是否大于 0。场景 1 直接检查，其他场景还要先通过 jo2.b.h。未匹配不进入展示。
7. **绑定页面。** jo2.a.d 收到成功状态才调用 s0。s0 返回真后写展示记录、更新状态并启动倒计时。s0 返回假走 J0(5,null)，不会继续启动该次计时器。

### 7.2　频次规则及边界

|条件|本地决定|
|---|---|
|没有频次配置|检查 app.splash_last_shown_time_long。与当前设备日期同日则本次不展示，跨日才继续检查缓存|
|配置可以解析|display_time 表示窗口内允许次数，period_length 表示天数。两者都要大于 0，缺失或非正数时 p 返回 false|
|有效规则但无展示记录|频次检查通过，继续看素材|
|有历史记录|按分号拆分 key_splash_display_record，从最新向前检查有效时间戳。日差大于或等于 period_length 时结束。窗口内计数严格小于 display_time 才通过|
|规则字符串解析抛出异常|捕获并记录异常后继续执行后续检查。不能将这一分支等同于无配置时的同日限制|
|展示已被接受|w 写入最后展示时间。新规则开关打开时还维护时间序列，多条记录时从前部清理日差超过 6 的旧记录。该清理条件不等同于所有用户一律七天限一次|

例如，仅为说明判定，若规则允许 3 个自然日内展示 2 次，昨天一次、今天一次，则今天再次启动不通过。三天前的记录不计入本窗口。这里按日期差统计，不按连续 72 小时滑动计时。记录发生在 s0 接受展示之后，用户随即跳过也不会自动撤销该记录。

### 7.3　视觉和点击热区

`MainFrameActivity.s` 按构建条件选用 RA 或 Rz。两者均含主图 0d65、按钮图 0c09 和 1db0。RA 使用 PddSplashTextView，Rz 使用 TextView。创建时先禁用跳过按钮。s0 取到所需文件后显示倒计时文字、注册点击；完成曝光和页面记录后再启用按钮。

|视图|布局及动态变化|点按行为|
|---|---|---|
|主图 0d65|普通布局保留底部区域。logo_modify=2 时进入全屏分支，可把底部边距清为 0。支持填充背景色|没有满足独立按钮条件时，监听器绑在主图|
|按钮图 0c09|XML 初值 220 × 60 dp。全屏路径且尺寸优化开启、图片高度有效时，改为 45 dp 高，宽度按原图宽高比计算|按钮视图存在、提供按钮图片、区域开关打开且 m2 允许时，仅在该分支给按钮图绑定落地点击|
|跳过 1db0|60 × 30 dp，右距 18 dp，底距 66 dp。支持配置文字色和底色|独立监听 b.onClick，记录 95244 后执行 z2。无需等倒计时归零才允许点按|

区域开关 `ab_splash_area_click_6760` 的代码缺省值为真。若 `ab_splash_btn_click_8160` 打开，m2 还要求全屏模式，否则 m2 默认允许。主图与按钮图的落地监听使用同一 if/else 选择。没有两个位置同时注册同一落地动作的依据。

### 7.4　计时、点击和关闭的区别

|事件|后续处理|用户结果|
|---|---|---|
|展示绑定完成|记录 GENERAL_IMPR 95249 及页面 10288 的 PV。资源类型 1 会异步加载位图|事件记录和图片真正绘制完成可能不同步|
|每次计时|show_duration 乘 1000 作为毫秒初值。第一次消息在 1000 ms 后，之后每次减 1000 ms。剩余值大于零时用整数秒更新跳过文案|时长来自配置，没有固定 3 秒或 5 秒的依据|
|触摸主图或按钮图|两条监听都进入 f2，记录 GENERAL_CLICK 95249。ForwardProps 非空时带 from_splash=true 打开目标，随后 finish。另有开关可追加 from=splash|直接进入素材目标。无法构造目标时，此方法未执行打开和 finish|
|手动跳过|记录 GENERAL_CLICK 95244 和素材 ID，直接调用 z2|与正常到期共用下一步判断|
|自然到期|将文字改为普通“跳过”，执行 J0(0,配置)，再调用 z2|不经过手动点击监听，不能把自然到期计成用户点击跳过|
|等待素材超时|Q 记录 splash_time_out 和 95243，进入 J0(4,null)|按非成功状态执行启动后续处理|
|不匹配或视图绑定失败|可分别进入 J0(3,null) 或 J0(5,null)|不进入正常结束的 z2 配置分支|
|系统返回|onBackPressed 经启动管理组件调度父类返回，管理组件缺失时此方法直接返回|未见该入口主动记录 95244，不能视作点击跳过|

**跳过后不一定回首页。** z2 只有在 forwardType 等于 1、forward_url 非空、`exp_support_jump_url_any_case_7679` 开启这三项同时成立时，才携带 from_splash=true 打开配置目标并结束启动页。否则调用 Th(0) 恢复常规启动分流，后者还会检查原始入口和页面状态。该实验在代码中的默认值为假，无法从 APK 得知某个用户实际是否命中。

### 7.5　开屏与其他营销层的终止对照

|组件|手动终止|自动终止|关闭后是否可能跳转|
|---|---|---|---|
|开屏|右下跳过，95244|按 show_duration 到期|两者均可能进入 z2 的配置目标|
|倒计时浮窗|显示关闭区才可按，完成码 5|按目标时间到期，完成码 0|主图另有独立 ForwardModel，关闭回调本身未携带目标|
|普通浮窗|可选关闭区，完成码 5|未在此模板核实固定关闭时长|图片点击独立转交目标|
|商品负反馈面板|点已绑定外层或特定选项|配置值大于 0 才安排自动收起|带链接原因可以打开其他页面|
|直接跳转层|没有要求点按的主图|模型解析后立即完成|模型有效时携带 URL 和完成码 3|


## 8　其他页面的具体按钮

下列编号按各页面 onClick 内的视图判断整理。同一编号如 0f31 在多处代表返回，但仍以当前页面实际回调为准。

|页面与控件|点击后的动作或跳转|
|---|---|
|评价视频编辑 0f31|调用 V 并记录 video_edit_back_btn_click。即使其他操作因当前状态被锁住，该返回入口仍能进入分支|
|评价视频编辑 0fc4、0fa9、1101、1094|依次对应滤镜或美化、裁剪、贴纸、音乐。前三者分别进入编号 0、3、2 的编辑模式，音乐入口会先隐藏当前若干工具视图。编辑动作受快速点击检查限制|
|评价视频播放 196d|结束当前播放页|
|店铺评价浏览 14d8|要求 tag 是评价实体。未登录则打开 login.html，登录后准备 review_id、pgc_id、goods_id 和深色模式上下文，再转交后续处理|
|物流详情 1a7d|外部来源需要物流公司 ID、订单号和运单号都存在，才继续处理，携带 entry_source、shipping_id、tracking_number 等|
|物流详情 10cd|按外部与内部来源分开处理。与分类页的同号按钮无关|
|个人资料 0f31、历史头像 0ae3|资料页交给宿主返回，历史头像页直接 finish|
|头像裁剪 193d、19fc|前者结束裁剪页，后者读取裁剪结果、写回 Activity 结果并结束|
|联系人页 1a0b|结束当前页|
|自我介绍浮层 0b29|先收软键盘，再结束浮层页面|
|动态个人页 0f31、0969|前者进入 m，后者进入 r0。与商品流的回顶入口同号，接收组件不同|
|动态聊天发红包 0f31|直接退出当前编辑页|
|媒体预览 0d39|从分页器读取当前项再交给选择处理。该入口操作当前页，未见固定商品路由|
|扫码页 0762、0820|共享权限检查。条件满足进入 a，否则先通知扫码组件，再等待权限回调|
|扫码页 08af、0f16|08af 进入图片识别相关处理，0f16 分支含 finish|
|支付设置 1f9a|打开 wallet_passwd.html，附加 type=3。这里仅描述页面导航|
|卡片拍摄 039b|交给宿主返回|
|切换账号 0f31|调用宿主返回|
|接收验证码 1af7|显示含确认、取消和关闭按钮的对话框，三个监听单独注册|
|权限请求浮层 1360、1361、1362|前两个回传 CompleteModel(0)，最后一个回传 CompleteModel(1)。不能由完成码推定系统已经授予权限|

## 9　页面、路由和布局索引

下表来自 REA 反编译的 `com.xunmeng.router.AptHub.initRouter`。178 条字面 URL 注册中列出 174 条前台相关记录，略去 4 条内部调试记录。另有 web、third_party_web 和 pdd_lego_v8_container 三个通用容器，使用非常量表达式作为地址参数，不按独立业务页计数。

- **查跳转**　搜目标 URL，再按类型找到接收类。同一 URL 可能映射多个类型，同一类也可以接收多个 URL。表中名称按功能标注，不保证与屏幕标题相同。
- **查布局**　布局栏为该类及其内部类在 DEX 中直接引用的布局常量，经本包 resources.arsc 映射到 r 目录。短名区分大小写，例如 wy 表示 `r/wy.xml`。可能包含子项、错误态和弹层，不能把所有文件依次拼成首屏。
- **查按钮**　编号来自 onClick、onLongClick、onTouch 或 onItemClick 中直接出现的视图常量，是核查入口。监听器委托、动态创建、使用对象等值比较或继承方法时可能没有常量。编号本身不证明显示条件、文字或完整跳转。具体行为优先看第 4 至 8 节。
- **缺项**　“—”表示本轮没有在相应直接引用中定位，不能当作界面不存在。第 1 节的 classification.html 是底部入口，而注册给 CategoryFragment 的字面地址是 catgoods.html。二者中间的重定向尚未核实。

### 9.1　主导航、搜索与商品

|页面|URL|类型|接收类|布局|交互编号|
|---|---|---|---|---|---|
|首页|`index.html`|pdd_home|HomeFragment|—|—|
|首页|`index.html`|home|HomeFragment|—|—|
|个人中心|`personal.html`|personal|PersonalFragment|JX|—|
|搜索结果|`search_result.html`|search|NewSearchFragment|Nk|—|
|登录|`login.html`|login|LoginFragment|—|09f5、196d、1d76、1e4f、1e5b|
|营销登录|`market_login.html`|market_login|MarketLoginFragment|—|—|
|订单列表|`orders.html`|pdd_orders|OrderListFragment|—|—|
|搜索输入|`search_view.html`|search_view|NewSearchFragment|Nk|—|
|分类内容|`catgoods.html`|pdd_category|CategoryFragment|wy|10cd、11f4、16cf|
|分类内容|`catgoods.html`|category|CategoryFragment|wy|10cd、11f4、16cf|
|通用浮层|`uni_popup.html`|uni_popup|UniPopupFragment|4L|—|
|对话框|`popup_dialog.html`|popup_dialog|HighLayerDialogFragment|4L|—|
|商品详情|`goods.html`|pdd_goods_detail|ProductDetailFragment|Z8、ZH|—|
|商品详情|`goods1.html`|pdd_goods_detail_goods1|ProductDetailFragment|Z8、ZH|—|
|商品详情|`goods2.html`|pdd_goods_detail_goods2|ProductDetailFragment|Z8、ZH|—|
|店铺|`mall_page.html`|pdd_mall|MallFragment|1q|0d48、0f31、11b7、11cd|
|店铺|`mall_page.html`|pdd_new_mall|MallFragment|1q|0d48、0f31、11b7、11cd|

### 9.2　订单、评价和个人资料

|页面|URL|类型|接收类|布局|交互编号|
|---|---|---|---|---|---|
|订单搜索|`transac_orders_search_results.html`|pdd_order_search|OrderSearchFragment|Jm|—|
|发表评价|`comments.html`|pdd_order_comment|OrderCommentFragment|—|19c1|
|追加评价|`additional_comments.html`|pdd_order_additional_comment|OrderAdditionalCommentFragment|—|—|
|评价视频编辑|`comment_video_edit.html`|pdd_comment_video_edit|VideoEditPreviewFragment|Af|0f31、0fa9、0fc4、1094、1101、193d、19fc、1ea7|
|评价相册浏览|`pdd_comment_camera_album_browser.html`|pdd_comment_camera_album_browser|CommentCameraAlbumPhotoBrowserFragment|z2|0151、1378|
|评价视频播放|`pdd_comment_video_play.html`|pdd_comment_video_play|VideoPlayFragment|Ae|196d|
|评价拍摄|`pdd_comment_camera.html`|pdd_comment_camera|CommentCameraFragment|Ac|1a55|
|评价拍摄|`pdd_comment_camera_v2.html`|pdd_comment_camera_v2|CommentCameraFragment|Ac|1a55|
|评价拍摄|`pdd_comment_camera_v3.html`|pdd_comment_camera_v3|CommentCameraFragment|Ac|1a55|
|评价拍摄|`pdd_comment_camera_v4.html`|pdd_comment_camera_v4|CommentCameraFragment|Ac|1a55|
|物流详情|`goods_express.html`|goods_express|ExpressMapFragmentWithWeb|Be、Bg|0568、0f31、10cd、1a7d|
|物流详情|`goods_express.html`|pdd_express|ExpressMapFragmentWithWeb|Be、Bg|0568、0f31、10cd、1a7d|
|物流详情|`goods_express.html`|pdd_express_map_h5|ExpressMapFragmentWithWeb|Be、Bg|0568、0f31、10cd、1a7d|
|设置|`setting.html`|personal_setting|SettingFragment|OR|0f31、1b53、1ba9|
|历史头像|`history_profile_photo.html`|history_profile_photo|HistoryProfilePhotoFragment|Lj|0ae3|
|个人资料|`personal_profile.html`|personal_new_profile|ProfileFragment|Lk|0f31|
|头像裁剪|`profile_crop.html`|personal_profile_crop|CropFragment|01|193d、19fc|

### 9.3　搜图、地址和收藏

|页面|URL|类型|接收类|布局|交互编号|
|---|---|---|---|---|---|
|图片搜索结果|`dp_search_result.html`|pdd_image_search_new_result_out|NewImageSearchFragment|EV|09c3、0d47、178e|
|搜图备用页|`dp_search_result.html`|pdd_search_common_back_up|ImageSearchBackUpFragment|ER|044c、09c2|
|图片搜索结果|`sjs_search_img.html`|pdd_image_search_new_result|NewImageSearchFragment|EV|09c3、0d47、178e|
|图片拍摄|`search_image_capture.html`|pdd_image_search_capture|ImageSearchFragmentV4|EX|09c2、09d9、0ae3、0b9d、0d2c、1a5a|
|自动搜图|`pdd_auto_image_search_page.html`|pdd_auto_image_search_page|ImageSearchFragmentV4|EX|09c2、09d9、0ae3、0b9d、0d2c、1a5a|
|收货地址|`addresses.html`|address_new|AddressLegoFragment|vt|—|
|结算网页层|`checkout_web_dialog.html`|pdd_checkout_web_dialog|SkuCheckoutWebDialogFragment|PR|—|
|商品收藏|`transac_batch_list.html`|pdd_favorite_immersive_new|FavListNewFragment|BH、BU|—|

### 9.4　好友与聊天

|页面|URL|类型|接收类|布局|交互编号|
|---|---|---|---|---|---|
|动态个人页|`timeline_user_profile.html`|pdd_timeline_user_profile_v2|MomentUserProfileFragmentNew|V4|0969、0f31|
|好友列表|`my_friends.html`|pdd_friends_list|FriendsFragmentV2|D7|—|
|好友搜索|`friends_search.html`|friends_search|FriendSearchFragment|D6|—|
|自我介绍弹层|`friends_self_intro_pop.html`|pdd_friends_self_intro_pop|TimelineSelfIntroductionPopFragment|Tr|06d3、06e0、0acc、0b29、0b61、1d3e|
|好友申请|`friends_requests.html`|pdd_requesting_friends|ApplicationFragment|D8、Ey|—|
|通讯录好友|`friends_conatct_list.html`|pdd_contact_friends_list|ContactFriendsFragment|D5|1a0b|
|通讯录搜索|`friends_contact_search.html`|pdd_contact_friends_search|ContactFriendsSearchFragment|D6|—|
|合并支付|`pdd_chat_combined_payment_v2.html`|pdd_chat_combined_payment_v2|ChatFavListFragment|BJ、Cg|—|
|会话详情|`chat_detail.html`|chat|MallChatFragment|—|—|
|消息列表|`chat_list.html`|chat_list_tab|ChatTabFragment|x9|—|
|官方会话|`official_chat.html`|official_chat|OfficialChatFragment|—|—|
|店铺会话|`mall_chat.html`|mall_chat|MallChatFragment|—|—|
|权益客服|`premium_rights_agent_chat.html`|premium_rights_agent_chat|PremiumRightsAgentChatFragment|—|—|
|商家聊天设置|`mall_chat_setting.html`|mall_chat_setting|MallChatSettingFragment|yA|—|
|会话地图|`chat_nav_map.html`|chat_nav_map|ChatMapFragment|H8|—|
|消息放大|`pdd_chat_message_zoom_in.html`|pdd_chat_message_zoom_in|MessageZoomInFragment|yG|—|
|表情详情|`pdd_chat_gif_detail.html`|pdd_chat_gif_detail|GifDetailFragment|xL|—|
|聊天设置|`pdd_chat_setting.html`|pdd_chat_setting|SingleSettingFragment|—|—|
|物流会话|`unique_logistic_chat.html`|unique_logistic_chat|LogisticsNewChatFragment|—|—|
|聊天大图|`chat_big_image_preview.html`|chat_big_image_preview|BigImagePreviewFragment|wH|—|
|聊天动态模板|`chat_lego_template.html`|chat_lego_template|ChatLegoMessageBoxAlertFragment|—|—|

### 9.5　动态与社交

|页面|URL|类型|接收类|布局|交互编号|
|---|---|---|---|---|---|
|动态首页|`timeline.html`|pdd_moments|MomentsFragment|TJ|07ce、0f20|
|动态详情浮层|`pdd_moments_detail_v2_popup.html`|pdd_moments_detail_v2_popup|MomentDetailV2PopupFragment|—|—|
|互动通知|`timeline_notification.html`|pdd_moments_interaction|RemindListFragment|Yf|—|
|动态详情|`timeline_detail_launch.html`|pdd_moments_detail_v2|MomentsDetailFragmentV2|Ql、Ye|—|
|评论选商品|`timeline_comments_goods_selected.html`|pdd_moments_comments_goods_selected|MomentsCommentGoodsFragment|TA|09de、0f1c|
|评论搜商品|`timeline_moments_goods_search.html`|pdd_moments_comments_goods_search|MomentsCommentGoodsSearchFragment|TE|09e4、193d|
|动态聊天|`moments_chat.html`|pdd_moments_chat_new|MomentsNewChatDetailFragment|—|—|
|媒体选择|`pdd_moments_image_picker.html`|pdd_pisces_selector|MediaSelectorFragment|KU|0f4d、0f55|
|媒体预览|`pdd_pisces_preview.html`|pdd_pisces_preview|MediaPreviewFragment|KT|0ae3、0d39|
|选择好友|`timeline_friends_selection.html`|pdd_timeline_friends_selection|FriendsSelectorFragment|—|—|
|红包遮罩|`moment_chat_red_packet_mask_popup.html`|pdd_moment_chat_red_packet_mask_popup|ChatRedEnvelopeMaskFragment|S5|—|
|发红包|`moments_send_red_packet.html`|pdd_moments_chat_red_package_send|MomentsChatRedPackageSendFragment|TH|0f31、1cb9、1d3e|
|红包详情|`moments_red_packet_chat_detail.html`|pdd_moments_red_packet_chat_detail|ChatRedEnvelopeDetailFragment|Tz|—|
|星标好友引导|`pdd_moment_star_friend_guide_popup.html`|pdd_moment_star_friend_guide_popup|ProfileStarFriendGuideHighLayerFragment|TQ|0b29、193d、19ab|
|社交拍摄|`pdd_moments_social_capture.html`|pdd_social_capture|SocialCaptureFragment|KP|0857、0f4e、167d、1680|
|视频预览|`pdd_moments_video_preview.html`|pdd_social_video_preview|VideoPreviewFragment|KS、KV|0ae3、19a9|
|发布面板|`timeline_send_moments_panel_popup.html`|pdd_timeline_send_moments_panel_popup|TimelineSendMomentsHighLayerFragment|Vr|—|
|互动红包|`timeline_interaction_red_envelope.html`|timeline_interaction_red_envelope|RedEnvelopeJumpFragment|TL|—|
|好友选择浮层|`timeline_friends_selector_container_popup.html`|pdd_timeline_friends_selector_container_popup|FriendsSelectorHighLayerContainerFragment|VW|—|
|星标管理引导|`pdd_moment_star_friend_manage_guide_popup.html`|pdd_moment_star_friend_manage_guide_popup|StarFriendManageGuideHighLayerFragment|TL|—|
|群排行|`pdd_moments_group_ranks_page.html`|pdd_moments_group_ranks_page_v2|MomentListChildFragment|TG|—|
|红包容器|`pxq_red_envelope_container.html`|pxq_red_envelope_container|RedEnvelopeContainerFragment|TK|—|
|好友提醒|`pdd_moments_remind_friend_detail.html`|pdd_moments_remind_friend_detail|MomentAtFriendListPopupFragment|RL|—|
|媒体浏览|`pxq_media_browser.html`|pxq_media_browser|PxqMediaBrowserFragment|V3|—|
|简易媒体浏览|`pxq_easy_mode_media_browser.html`|pxq_easy_mode_media_browser|PxqEasyModeMediaBrowserFragment|—|—|
|详情弹层|`pdd_moments_detail_popup.html`|pdd_moments_detail_popup|MomentDetailPopupFragment|—|—|
|好友详情弹层|`pdd_moments_list_friend_detail_popup.html`|pdd_moments_list_friend_detail_popup|MomentListFriendDetailPopupFragment|—|—|

### 9.6　专题、消息盒子、评价和店铺

|页面|URL|类型|接收类|布局|交互编号|
|---|---|---|---|---|---|
|活动专题|`subjects.html`|pdd_subjects_ext|SubjectsExtFragment|—|—|
|消息盒子|`chat_msg_card.html`|pdd_notification_box|NotificationBoxFragment|IQ、Yg|—|
|消息盒子设置|`notification_box_setting.html`|pdd_notification_box_setting|NotificationBoxSettingFragment|Yi|—|
|通知设置|`notification_box_notify_setting.html`|pdd_notification_box_notify_setting|ActivityNotifySettingFragment|IN|—|
|商品评价|`goods_comments.html`|pdd_comment_list|CommentListFragment|—|—|
|评价浏览|`goods_comment_browse.html`|pdd_comment_browse|CommentBrowseFragment|LK|09c2、09c8|
|评价浏览新版|`goods_comment_browse_new.html`|pdd_comment_browse_new|NewCommentBrowseFragment|LI、Mg、My|—|
|评价图片列表|`goods_comment_picture_list.html`|pdd_comment_picture_list|CommentPictureListBrowseFragment|LM|07be、09c2|
|网络诊断|`pdd_network_diagnose.html`|pdd_network_diagnose|NetworkDiagnoseFragment|IM|—|
|店内搜索|`mall_search_result.html`|pdd_mall_search|MallSearchFragment|GM|—|
|店铺评价|`mall_comment.html`|pdd_mall_comment|MallCommentFragment|GK、Gp|—|
|店铺评价浏览|`mall_comment_browse.html`|pdd_mall_comment_browse|MallCommentListBrowserFragment|—|0713、14d8|
|关注上新|`psnl_mall_collection.html`|pdd_fav_mall_arrival|FavoriteMallNewArrivalFragment|Cz|0969|
|种草页|`plant_grass_page.html`|plant_grass_page|PlantGrassFragment|—|—|
|上新媒体浏览|`fav_arr_media_browser_fragment.html`|fav_arr_media_browser_fragment|FavArrMediaBrowserFragment|—|—|
|店铺分类|`comm_mall_cate_view.html`|mall_sort|MallProductSortFragment|GO|—|
|店内搜索新版|`mall_new_search_result.html`|pdd_mall_new_search_result|NewMallSearchResultFragment|16、GN|—|

### 9.7　直播和视频

|页面|URL|类型|接收类|布局|交互编号|
|---|---|---|---|---|---|
|直播间|`live_room.html`|pdd_live_play_room|GalleryFragment|—|038d|
|单直播间|`single_live_room.html`|pdd_live_single_room|PDDLivePlayFragment|—|—|
|图文详情|`moore_pic_text_detail.html`|moore_pic_text_detail|MoorePicTextDetailFragment|—|—|
|直播标签页|`pdd_live_tab_list.html`|pdd_live_tab_v2|LiveTabFragment|11、1U|—|
|直播底部面板|`pdd_live_lego_bottom_sheet.html`|pdd_live_lego_bottom_sheet|LegoBottomSheetDialogHostFragment|—|—|
|直播结束|`live_publish_end.html`|pdd_live_publish_end|PublishEndFragment|4b|—|
|封面拍摄|`pdd_live_publish_cover_shoot.html`|pdd_live_publish_cover_shoot_dex|—|—|—|
|封面裁剪|`pdd_live_publish_cover_crop.html`|pdd_live_publish_cover_crop|PublishCoverCropFragment|4c|0413、0b4d、10d2|
|编辑发布|`video_edit_publish.html`|video_edit_publish|VideoEditAndPublishFragment|5o|—|
|编辑发布模块|`video_edit_publish.html`|video_edit_publish_dex|—|—|—|
|图文发布|`video_edit_pic_publish_dex.html`|video_edit_pic_publish_dex|—|—|—|
|混剪|`pdd_vk_mix_video.html`|pdd_vk_mix_video|VideoCaptureMixCameraFragment|5e|—|
|视频裁剪|`pdd_edit_crop_video_fragment.html`|pdd_edit_crop_video_dex|—|—|—|
|选择商品图片|`comm_pictures.html`|pdd_goods_chosen_pics|CommentChosenPicsFragment|Lw|—|
|视频商品广告|`moore_video_goods_ad.html`|pdd_moore_video_goods_ad|GoodsAdGalleryFragment|—|—|
|短视频|`moore_video.html`|pdd_moore_video|MooreVideoGalleryFragment|—|—|
|选择视频|`pdd_capture_select_video_v2.html`|pdd_capture_select_video_v2|CaptureCameraAlbumV2Fragment|5b|—|
|动态相册|`pdd_vk_common_lego_album.html`|pdd_vk_common_lego_album|LiveCommonCameraAlbumFragment|1T|0e82、14a5|

### 9.8　会话分支、红包与图集

|页面|URL|类型|接收类|布局|交互编号|
|---|---|---|---|---|---|
|聊天红包支付|`pdd_chat_hong_bao_pay.html`|pdd_chat_hong_bao_pay|HongbaoPayFragment|x0|—|
|直播达人聊天|`pdd_chat_live_expert.html`|pdd_chat_live_expert|DaRenChatFragment|—|—|
|达人资料|`pdd_chat_daren_userinfo.html`|pdd_chat_daren_userinfo|DarenUserFragment|xf|—|
|买菜聊天|`chat_detail_ddmc.html`|chat_detail_ddmc|MaiCaiChatFragment|—|—|
|工单会话|`official_ticket_chat.html`|official_ticket_chat|OfficialTicketChatFragment|—|—|
|消息菜单弹层|`message_box_menu_alert.html`|message_box_menu_alert|ChatLegoMessageBoxAlertFragment|—|—|
|跟买红包详情|`follow_buy_red_packet_detail.html`|follow_buy_red_packet_detail|ChatRedPacketDetailFragment|—|—|
|个人二维码|`my_qr_code.html`|pdd_social_qr_code|MyQrCodeFragment|D9|—|
|商品图集|`goods_photo_browse.html`|goods_photo_browse|GoodsPhotoBrowseFragment|Yv|09c2|
|规格图集|`pdd_photo_goods_sku.html`|pdd_goods_detail_sku_browse|SkuPhotoBrowseFragment|KH|—|
|上传商品列表|`upload_goods_list.html`|pdd_upload_goods_list|GoodsListFragment|—|—|

### 9.9　钱包前端页面

|页面|URL|类型|接收类|布局|交互编号|
|---|---|---|---|---|---|
|钱包首页|`transac_wallet.html`|app_wallet_home|WalletHomeFragment|5A|—|
|银行卡列表|`transac_wallet_cards.html`|app_wallet_bank_list|BankListFragment|Wv|—|
|支付设置|`transac_wallet_settings.html`|app_wallet_pay_setting|PaySettingFragment|Wy|1d46、1f4f、1f96、1f9a、1fc0、1fc1|
|充值|`transac_wallet_recharge.html`|app_wallet_recharge|WalletRechargeFragment|Wz|09e4、1894、19ab、1fb9|
|支付落地页|`wallet_pay_landing.html`|pdd_wallet_pay_landing|WalletPayLandingFragment|6J|—|
|钱包密码|`wallet_passwd.html`|pdd_wallet_passwd|PasswdFragment|51|1258、1a70|
|选卡|`wallet_select_card.html`|pdd_wallet_select_card|SelectCardFragment|6I|—|
|身份证上传|`transac_wallet_idcard_upload.html`|pdd_wallet_id_upload|—|—|—|
|钱包图片浏览|`wallet_photo_browser.html`|pdd_wallet_photo_browser|—|—|—|
|提现结果|`transac_wallet_withdraw_result.html`|app_wallet_withdraw_result|WalletWithdrawResultFragment|5A|—|
|手势锁|`transac_wallet_pattern_lock.html`|app_wallet_pattern_lock|PatternLockFragment|Ww|1c10|
|安全设置|`transac_wallet_safety_setting.html`|app_wallet_safety_setting|—|—|—|
|手势锁设置|`transac_wallet_pattern_lock_settings.html`|app_wallet_pattern_lock_settings|PatternLockSettingFragment|Wx|—|
|重设方式|`transac_wallet_reset_pwd_choose.html`|pdd_wallet_pay_reset_pswd_choose|ForgetPasswordMethodFragment|5W|1a21、1f31、1f32、1f33|
|分期选卡|`wallet_select_installment_card.html`|wallet_select_installment_card|SelectInstallmentCreditCardFragment|6t|—|
|金额隐私|`transac_wallet_money_privacy.html`|app_wallet_money_privacy|—|—|—|
|数字证书|`transac_wallet_digital_cert.html`|pdd_wallet_digital_cert|—|—|—|
|卡片识别拍摄|`transac_wallet_ocr_camera.html`|pdd_wallet_ocr_camera|CardCameraFragmentV3|5U|039b、08f6|
|识别结果|`transac_wallet_ocr_result.html`|pdd_wallet_ocr_result|CardIdConfirmFragment|5V|05da|

### 9.10　账号、扫码及通用浮层

|页面|URL|类型|接收类|布局|交互编号|
|---|---|---|---|---|---|
|消息设置|`messages_settings.html`|pdd_message_setting|MessageSettingFragment|Yh|—|
|账号管理|`account.html`|pdd_account|AccountFragment|Fu|—|
|扫码|`qr_scan.html`|pdd_qr_scan|QrScanFragment|Fe|0762、0820、08af、0f16|
|国际手机号登录|`international_phone_login.html`|international_phone_login|InternationalPhoneLoginFragment|FF|0297、06d6、0c15、0cc1、0cf3、0dda、0f31、19c3、1d44、1e5d|
|切换账号|`login_exchange_account.html`|login_exchange_account|SwitchAccountTabFragment|F3|0d1b、0f31|
|接收验证码|`yzm_receive.html`|yzm_receive|ReceiveYzmFragment|FZ|0f31、1af7|
|通用拍摄|`pdd_capture.html`|pdd_capture|VideoCaptureGalleryFragment|5d|—|
|普通浮层|`common_float_highlayer.html`|common_float_highlayer|CommonFloatHighLayerFragment|4N|—|
|倒计时浮层|`common_countdown_float_highlayer.html`|common_countdown_float_highlayer|CommonCountDownFloatHighLayerFragment|4M|—|
|直接跳转层|`direct_jump_highlayer.html`|direct_jump_highlayer|JumpDirectHighLayerFragment|—|—|
|视频浏览|`video_container_common.html`|pdd_video_container_common_browser|NewMediaBrowseFragment|wb|—|
|评价媒体浏览|`comment_media_browse.html`|app_comment_media_browse|CommentMediaBrowseFragment|—|—|
|领取转账红包|`pdd_transfer_red_packet_receive.html`|pdd_transfer_red_packet_receive|RedPacketReceiveFragment|Xi|—|
|模块过渡|`plugin_transition_page.html`|plugin_transition_page|DexTransitionFragment|4J|—|
|权限请求层|`market_permission_request_highlayer.html`|market_permission_request_highlayer|MarketPermissionRequestHighLayer|4z|1360、1361、1362|

### 9.11　其他社交和会话入口

|页面|URL|类型|接收类|布局|交互编号|
|---|---|---|---|---|---|
|推荐历史|`pdd_moments_rec_history.html`|pdd_moments_rec_history|MomentsRecHistoryFragment|TI|—|
|高清评价浏览|`pxq_hq_review_goods_media_browser.html`|pxq_hq_review_goods_media_browser|PxqReviewGoodsBrowserFragment|—|—|
|添加好友引导|`pdd_social_add_friends_share_guide.html`|pdd_social_add_friends_share_guide|AddFriendsShareGuideFragment|D4|—|
|集运会话|`consolidation_chat.html`|consolidation_chat|ConsolidationChatFragment|—|—|

## 10　布局组件清单

第 9 节关联到 121 份不同的 XML。以下按文件短名检索。根节点单列，其余统计只计本文件内直接声明的后代节点，省略普通包裹容器、分隔线和定位辅助节点。include 表示另引布局，ViewStub 表示按需填充。控件总数包含默认隐藏项。数量反映静态模板，列表条数和实际可见数由绑定数据决定。

|布局|根节点|内部组件及声明次数|
|---|---|---|
|01|ConstraintLayout|ImageCropView、IconSVGView × 2、TextView|
|11|ConstraintLayout|LiveTabViewPager、ViewStub × 2、ClickableImageView × 4、LiveTabTabLayout、TextView × 3、CardView、ImageView × 3|
|16|MallProductWithRecListView|未见其他独立组件|
|1T|ConstraintLayout|include、ImageView|
|1U|ConstraintLayout|LiveTabViewPager、ViewStub × 2、ClickableImageView × 4、LiveTabTabLayout、TextView × 3、CardView、ImageView × 3|
|1q|MallRootFrameLayout|HighLevelMallSecondFloorContainer、ViewPager、FlexibleTextView、ImageView × 5、MallPtrFrameLayout、CustomNestedScrollContainer、MallTouchRelativeLayout、SizeChangeLinearLayout、MallHeaderRecyclerView、include × 3、StickyTabLayout × 2、MallDisableSlideViewPage、PDDRecyclerView、MallCombinedOrderView、ErrorStateView|
|4J|ConstraintLayout|IconView、TextView、ErrorStateView|
|4L|FrameLayout|未见其他独立组件|
|4M|RelativeLayout|ImageView、TextView、CountDownTextView、IconSVGView|
|4N|RelativeLayout|ImageView、TextView × 2、IconSVGView|
|4b|FrameLayout|未见其他独立组件|
|4c|ConstraintLayout|PhotoBrowserView、PublishCoverCropView、ImageView × 2、TextView × 3、BorderTextView|
|4z|RelativeLayout|TextView × 3、IconSVGView|
|51|ConstraintLayout|PddTitleBar、TextView × 5、NormalPwdInputView、IconView|
|5A|ConstraintLayout|未见其他独立组件|
|5U|ConstraintLayout|CaptureSurfaceView、IconSVGView、TextView × 2|
|5V|ConstraintLayout|PddTitleBar、TextView × 3、RoundedImageView × 2、ImageView、BorderTextView、BankConfirmView、IdentityConfirmView|
|5W|ConstraintLayout|PddTitleBar、TextView × 5、ScrollView、include × 3、ImageView、ErrorStateView|
|5b|ConstraintLayout|ImageView|
|5d|ConstraintLayout|RoundedFrameLayout、ImageView × 3、VideoCaptureViewPager、RecyclerView|
|5e|ConstraintLayout|RoundedFrameLayout|
|5o|FrameLayout|include × 3|
|6I|ConstraintLayout|include、RoundedCornerFrameLayout、RecyclerView|
|6J|ConstraintLayout|PddTitleBar、TextView × 6、SafeSupportView、ErrorStateView|
|6t|ConstraintLayout|未见其他独立组件|
|Ac|ConstraintLayout|RoundedFrameLayout × 2、ImageView × 2、ViewStub、TextView × 4、include、CommentVideoCircleProgressBar、FlexibleTextView|
|Ae|RelativeLayout|ImageView × 2、FlexibleFrameLayout、RoundedCornerFrameLayout、TextView、VideoPlayProgressBar|
|Af|FrameLayout|VideoEditView、StickerView、CornerView、ImageView × 2、include × 3、TextView × 2、VideoPlayProgressBar|
|BH|ConstraintLayout|MaxHeightRecyclerView、IconSVGView、TextView|
|BJ|ConstraintLayout|TextView × 3、ViewStub × 2、ExtendProductListView、FlexibleFrameLayout、IconSVGView、include、ErrorStateView|
|BU|ConstraintLayout|ImageView、include × 4、FlexibleTextView、ViewStub × 4、TextView × 6、IconSVGView、FlexibleFrameLayout、ExtendProductListView、ErrorStateView|
|Be|ConstraintLayout|TextView × 2|
|Bg|FrameLayout|SlidingUpPanelLayout、include × 3、ParentProductListView、ErrorStateView、IconSVGView、TextView、RatioImageView|
|Cg|ConstraintLayout|TextView × 4、IconSVGView、AppCompatTextView、FlexibleTextView × 2|
|Cz|OnSizeChangedFrameLayout|ProductListView、TextView、IconView、PddTitleBar、FavArrTitleBar、include、ErrorStateView|
|D4|ConstraintLayout|PddTitleBar、ProductListView、ViewStub|
|D5|FrameLayout|PddTitleBar、ProductListView、include、IndexLineLayout、TextView、ImageView、SideBar、ErrorStateView|
|D6|FrameLayout|include、ProductListView、ErrorStateView|
|D7|FrameLayout|include、ProductListView、TextView × 2、SideBar、ErrorStateView|
|D8|FrameLayout|include × 3、ProductListView、ErrorStateView|
|D9|RelativeLayout|include、FlexibleFrameLayout、ImageView × 4、TextView × 3、FlexibleTextView × 3、FlexibleIconView × 2、ErrorStateView|
|ER|ConstraintLayout|TextView × 3、IconSVGView、ImageView|
|EV|ConstraintLayout|ImageSearchNestedScrollContainer、ImageScrollView、FlexibleRelativeLayout、SafeDrawImageView、ImageView、FlexibleFrameLayout、RecyclerView × 3、include × 2、TabLayout、FlexibleConstraintLayout、IconView、TextView × 2|
|EX|ConstraintLayout|CaptureSurfaceView × 2、ImageView × 8、TextView × 5、IconView、IconSVGView、ViewStub × 2、CaptureHintView、FlexibleTextView、AlbumBottomSheet、CodeJumpTipsView|
|Ey|RelativeLayout|ImageView、TextView|
|F3|RelativeLayout|include × 2、RecyclerView|
|FF|FrameLayout|include × 2、ViewStub、TextView × 6、IconSVGView × 3、PddAppCompatEditText × 2、ProtocolView、PddButtonDesign、ImageView|
|FZ|FrameLayout|include、TextView × 5、VerificationCodeEditText|
|Fe|RelativeLayout|QrScanWidget、include、FlexibleFrameLayout、RoundedImageView、ImageView|
|Fu|FrameLayout|未见其他独立组件|
|GK|FrameLayout|ScrollingWrapperVerticalView、MallOverFlingProdcutListView、PddTitleBar、IconSVGView、TextView、TextSwitcher、include、ErrorStateView|
|GM|LinearLayout|SearchBarView、IconView × 3、TextView × 2、SeeMoreTagLayout × 2|
|GN|MallRootFrameLayout|MallSearchStickyView、CommonSearchResultTitleBarView、ViewStub × 2、RecyclerView、ImageView、TextView、ErrorStateView、include、MallCombinedOrderView|
|GO|MallRootFrameLayout|MallSearchStickyView、include × 2、StickyTabLayout、MallProductListView、MallDisableSlideViewPage、ViewStub、ErrorStateView、MallCombinedOrderView|
|Gp|LinearLayout|TextView × 3|
|H8|ConstraintLayout|TextView × 3、CoordinatorLayout、CommonSearchWebView、ImageView、FloatingActionButton、IconSVGView、CommonSearchEntranceLayout、SearchBarView、ProductListView、LoadingHeader、ErrorStateView|
|IM|FrameLayout|PddTitleBar、ImageView、TextView × 3、BorderTextView、ViewStub|
|IN|FrameLayout|CommonTitleBar|
|IQ|ConstraintLayout|TextView × 2、ImageView|
|JX|FrameLayout|SpringListView、ViewStub × 6|
|Jm|FrameLayout|include × 4、OrderProductListView、ErrorStateView|
|KH|RelativeLayout|DragLayout、GoodsCustomViewPager、SkuNavigatorView、TextView、IconSVGView|
|KP|ConstraintLayout|RoundedFrameLayout、ImageView × 3、IconSVGView、FlexibleTextView × 2、SocialVideoCircleProgressBar、include × 2|
|KS|ConstraintLayout|PhotoFixView、FlexibleIconView、FlexibleTextView|
|KT|ConstraintLayout|CustomViewPager、FlexibleIconView、ImageView、include|
|KU|RelativeLayout|RecyclerView、include × 3、PreviewFrameLayout|
|KV|ConstraintLayout|SocialVideoPlayerView、FlexibleIconView、FlexibleTextView|
|LI|ConstraintLayout|PhotoBrowserTopBarView、BottomInfoContainerView、NormalSeekBar、include、LottieAnimationView × 2、TextView|
|LK|RelativeLayout|DragLayout、GoodsCustomViewPager、IconSVGView × 2、TextView × 2、include × 2、LottieAnimationView × 2|
|LM|FrameLayout|IconSVGView × 3、TextView × 5、ProductListView、include|
|Lj|LinearLayout|IconSVGView、CustomViewPager、PDDRecyclerView|
|Lk|LinearLayout|include、RecyclerView|
|Lw|ConstraintLayout|ScrollingWrapperVerticalView、ProductListView、ErrorStateView|
|Mg|PhotoTagOverlayView|未见其他独立组件|
|My|FrameLayout|VideoPlayOverlayView、PhotoTagOverlayView|
|Nk|FrameLayout|未见其他独立组件|
|OR|FrameLayout|include × 2、NestedScrollView、FlexibleTextView × 2|
|PR|LinearLayout|TextView、IconSVGView|
|Ql|LinearLayout|include、PxqEmotionPanel|
|RL|FrameLayout|ProductListView、TextView、FlexibleIconView|
|S5|FrameLayout|ChatRedPacketMaskView|
|TA|ConstraintLayout|FlexibleTextView × 3、TextView、FlexibleIconView、RichTextGuideTitleLayout、StandardTextTabBar、CustomViewPager、ErrorStateView|
|TE|FrameLayout|FlexibleTextView、IconView、FlexibleIconView、PddAppCompatEditText、ProductListView、ErrorStateView|
|TG|CustomInsetsFrameLayout|include、RefreshRecyclerView、ErrorStateView|
|TH|FrameLayout|FlexibleTextView × 5、TextView × 7、IconSVGView、FlexibleRelativeLayout × 4、PddAppCompatEditText × 3、ImageView、SafetyPayNumberView、ErrorStateView|
|TI|LinearLayout|PddTitleBar|
|TJ|CustomInsetsFrameLayout|RefreshRecyclerView、include × 3、ImageView、ViewStub、ErrorStateView|
|TK|FrameLayout|未见其他独立组件|
|TL|FrameLayout|未见其他独立组件|
|TQ|FrameLayout|FlexibleConstraintLayout、TextView、FlexibleTextView × 2、FlexibleView、FlexibleImageView、IconView|
|Tr|ConstraintLayout|IconSVGView、TextView × 6、FlexibleConstraintLayout、PddAppCompatEditText、FlexibleIconView × 2、MaxHeightScrollView、ImageView × 2、FlexibleTextView、IconView、CustomPreviewFrameLayout|
|Tz|RelativeLayout|CustomScrollingWrapperVerticalView、ProductListView、include、ErrorStateView|
|V3|FrameLayout|FlexibleFrameLayout、TextView|
|V4|FrameLayout|ProfilePullRecyclerView、include × 4、ErrorStateView|
|VW|FrameLayout|TextView、FlexibleIconView|
|Vr|FrameLayout|FlexibleConstraintLayout、TextView、FlexibleTextView、PxqIconSVGView、FlexibleIconView|
|Wv|ConstraintLayout|PddTitleBar、RecyclerView、ErrorStateView|
|Ww|ConstraintLayout|PddTitleBar、TextView × 3、PatternLockView|
|Wx|LinearLayout|PddTitleBar、TextView × 3、SilentCheckSwitch、FlexibleLinearLayout、IconView|
|Wy|LinearLayout|PddTitleBar、FlexibleLinearLayout × 3、TextView × 15、IconView × 6、FlexibleView × 2、ImageView × 2、SilentCheckSwitch、FlexibleConstraintLayout|
|Wz|FrameLayout|PddTitleBar、MarqueeTextView、KeyboardAwareLinearLayout、TextView × 9、FlexibleLinearLayout、ImageView、IconView、SafetyPayNumberView、SafetyPayNumberEditText、IconSVGView、FlexibleTextView、ErrorStateView|
|Xi|RelativeLayout|PddTitleBar、RpReceivedDetailView、BorderTextView、TextView × 2、RpReceiveKeepDialog、RpReceiveReturnDialog|
|Ye|RelativeLayout|ScrollingWrapperVerticalView、ProductListView、PxqTitleBar、ViewStub、IconView、TextView、FlexibleTextView、FlexibleIconView、ErrorStateView|
|Yf|RelativeLayout|PddTitleBar、ProductListView、include、ErrorStateView|
|Yg|ConstraintLayout|ScrollingWrapperVerticalView、ProductListView、ImageView × 2、TextView × 2、CommonTitleBar|
|Yh|LinearLayout|CommonTitleBar、NestedScrollView、TextView × 18、Switch × 3、IconSVGView × 5|
|Yi|LinearLayout|CommonTitleBar、TextView × 2、IconView|
|Yv|FrameLayout|include、TextView、GoodsGalleryCouponView|
|Z8|ShadowFrameLayout|TextView、IconSVGView、ImageView|
|ZH|LinearLayout|PddTitleBar、IconSVGView、TextView、FlexibleTextView|
|vt|FrameLayout|include|
|wH|ConstraintLayout|PhotoView、ChatCommonTitleBar|
|wb|ConstraintLayout|DragLayout、PhotoBrowserViewPager、IconSVGView、TextView|
|wy|FrameLayout|include × 2、CustomViewPager、TabLayout、IconSVGView、DividerLinearLayout、ViewStub、ErrorStateView|
|x0|FrameLayout|include、TextView × 6、PddAppCompatEditText × 2|
|x9|ConstraintLayout|RoundedImageView × 4、ViewStub × 2、TextView × 8、ImageView、RoundedGifImageView、IconView × 2、include|
|xL|LinearLayout|include、PhotoView|
|xf|FrameLayout|include、RoundedImageView、TextView × 6、ImageView × 3、Switch × 2|
|yA|FrameLayout|CommonTitleBar、TextView × 2、Switch × 2、RecyclerView|
|yG|ScrollView|HttpTextView|
|z2|ConstraintLayout|ImageView × 3、TextView、include|

## 11　尚不能从本包确认的交互

1. 第 1.3 节的活动入口能核实目标和参数。专题页内部每个会场的当前标题、楼层、领取条件、倒计时和退出挽留取决于实际下发内容。
2. `moore_video_goods_ad.html` 注册到 GoodsAdGalleryFragment。当前可核实的是视频商品广告入口，未核实每隔几条插入、跳过按钮何时解锁、滑走是否计作关闭。不得套用开屏的 show_duration。
3. 订单详情、支付结果、退款和动态地址表单等入口存在服务端或容器内内容。没有对应运行态页面时，无法给出可信的逐像素还原、所有按钮实际文字和所有点击后的最终地址。
4. 本文核验范围为所给 8.36.0 安装包。未安装或启动客户端，未模拟账号或真实交易。路由表、布局声明、点击分支和服务端最终呈现是不同层次的证据。

## 12　视频广告、直播浮层与专题页的点击分支

本章和后续章节按第 9 节的 URL 反查接收类，再追踪实际监听器。编号沿用第 5 节记法。继承来的动作只在相应控件出现且监听生效时成立。

### 12.1　视频商品广告 moore_video_goods_ad.html

`GoodsAdGalleryFragment` 在本包仅声明构造器，直接继承 `GalleryFragment`。`MooreVideoGalleryFragment` 也继承该类。普通视频和广告的外层返回行为可以共用，视频条目内部的商品按钮仍由各自内容组件决定。

|触发|条件|界面结果|
|---|---|---|
|点击画廊 038d|通过快速点击检查，当前条目可取到时，从用于记录的页面上下文移除 goods_id，记录区域 4135896、元素 4135897|进入 Ym 返回处理。移除统计字段不会删除商品|
|Ym 第一层|内部 H1 标记未就绪|交给 b 并消费事件，不继续执行后面的直接退出|
|当前视频条目接管|当前 GalleryItemFragment 存在且 onBackPressed 返回真|停在画廊，由条目自己处理。例如是否收起某一面板须看具体条目|
|没有登记的浮层接收方，且 K1 不大于零|前面分支均未消费|调用 Em。需要恢复方向且当前为横屏时先切回竖屏，标记正在结束并 finish|
|没有登记的浮层接收方，但 K1 大于零|先撤销待执行消息并调用 c|安排 500 ms 后的退出任务|
|有登记的接收方|撤销旧任务，发出 LiveGalleryOnBack。携带 high_layer_id、gallery_id，标签 ID 有效时追加 live_tab_tab_id|给浮层处理返回的机会，同时安排 500 ms 后的退出任务|
|失败页点重试|onRetry 清除当前错误态，重置相关加载组件并记下重试时间|按当前模式重新加载，不直接执行广告落地跳转|

**500 ms 是返回处理中的延迟任务。** 它不代表广告的最短停留时间或跳过解锁时间。这里追到的是画廊级退出，不足以确定单个广告内部的按钮字样、插入频率和滑走后的计费规则。

### 12.2　直播底部面板 pdd_live_lego_bottom_sheet.html

`LegoBottomSheetDialogHostFragment.onCreate` 订阅 DismissLegoBottomSheetDialog。初始化后若缺少面板目标，直接结束宿主；目标存在才创建底部面板。系统返回优先 dismiss 当前面板，面板不存在则交给父类。

|收到的关闭消息|处理|
|---|---|
|当前没有面板|返回，不做关闭|
|消息体为空|关闭当前面板|
|dialog_id 为空或与当前相同|关闭当前面板|
|dialog_id 非空且不同|保留当前面板，防止其他面板的消息误关本层|

这里的消息匹配与 `common_countdown_float_highlayer.html` 的倒计时完成码相互独立。

### 12.3　活动专题 subjects.html

`SubjectsExtFragment.onCreate` 先取 ForwardProps 的 URL。存在 props 时读取 scene_group_ext，把它记入页面上下文。若原 URL 为空，再从参数中的推送地址取值。接下来尝试构建专题子容器。缺少可用场景的回退分支会复用页面上下文、把原地址交给路由并结束当前宿主。参数解析异常有单独的提前返回路径。

系统返回先问父类。未消费时再按配置交给专题场景或其中的子页。因此第 1.3 节的多个 subjects_id 可以共用入口，但活动内的领取、购买及挽留按钮不能套用同一组处理。

## 13　通知与评价页面

### 13.1　消息盒子 chat_msg_card.html

|控件或操作|具体效果|
|---|---|
|动态菜单加载|NotificationBoxFragment.Gj 先检查菜单数组和上下文。没有条目时不构建。有效时显示菜单容器，清理旧子视图，再按条目生成操作项。部分配置会把数据暂存到页面就绪后处理|
|点击菜单项|sj 先拒绝快速重复点击。内容为数组时以当前视图为锚点，传入消息分组和子数组展示二级菜单。其余分支交给 RouterService|
|标题右侧动作|虽然方法名为 onShare，消息组为 1 时实际进入通知设置并记录 4864898。配置允许时加载 notification-reminder-setting.html，来源为 pdd_notification_box，否则打开 notification_box_notify_setting.html|
|其他消息组的右侧动作|需要同时满足功能开关和 Rj 对当前分组的判断才调用 f(view)。不能把全部消息组都画成同一颗设置按钮|
|返回|标题返回交给 Activity。系统返回先问内部处理器 c，处理器接管时不再交给父类|
|旧设置页 notification_box_setting.html|Yi 打开 notification_box_notify_setting.html，显式类型 pdd_notification_box_notify_setting，来源 old_notification_setting。旧页返回直接 finish|
|通知设置子页|ActivityNotifySettingFragment.Yi 直接结束当前页。关闭设置页面本身不等于关闭全部消息通知|

### 13.2　评价筛选、单图浏览与图片列表

1. **评价列表 goods_comments.html。** CommentListFragment.Cj 打开 lego_goods_detail_spec_filter_popup.html，弹层标识 commentSpecFilterPopup。始终传入商品 ID 和深色模式状态。已有规格数组非空才传 last_selected_specs，gk 条件成立才加 label_id。首次打开和再次打开可携带不同选择。
2. **评价大图 goods_comment_browse.html。** 09c8 进入 W，必要数据缺失时不继续。正常时记录 40782，打开 goods_comment_picture_list.html，类型为 pdd_comment_picture_list。传入 tag_id、goods_id、sku_data_key、not_show_sku_filter、query_source，特定开关下再传 support_dark_mode。Android API 28 及以上把 not_support_slide 设为真。09c2 调用 b 结束当前浏览。
3. **新版评价大图 goods_comment_browse_new.html。** NewCommentBrowseFragment.initView 含参数或初始化不满足时结束宿主的路径，还有隐藏 BrowserPriceView 的分支。因此不能假设浏览评价时始终出现购买价格条。
4. **评价图片列表 goods_comment_picture_list.html。** 该页使用自己的 onClick，09c2 调用 a，07be 调用 c。与单图页的 09c8 有不同监听器。
5. **店铺评价 mall_comment.html。** MallCommentFragment.gj 给标题区域绑定返回监听 f，触发 Activity.onBackPressed。卖点区域按数据生成富文本，附 tag_dim_id 记录。进入店铺评价浏览后，回复入口可由 notShowReply 隐藏，出现时执行第 8 节的登录分支。


**补充图片列表的操作结果。** `CommentPictureListBrowseFragment.a/c` 表明 09c2 在宿主有效时调用系统返回。07be 切换 CommentSkuFilterView，原来隐藏或不可见时以动画显示，原来可见时以动画隐藏。未绑定筛选视图则不执行。这个按钮只切换筛选面板，不会直接选择某个规格。

### 13.3　评价拍摄、编辑、发布与追评

|页面|用户动作和判断|结果|
|---|---|---|
|评价相册浏览|点 0151 或按系统返回|两者都取当前选择数据并以 false 调用 aj，结果码 257，随后结束。aj 的 true 分支则回传 -1，不能把浏览返回算成确认选择|
|评价拍摄|选取视频进入编辑|CommentCameraFragment.fk 将数据装入 Bundle，转交 comment_video_edit.html|
|评价拍摄|选择图片后继续|ik 把选择内容写入 selected_pic，按 isAdditional 决定进入 additional_comments.html 或 comments.html。四个拍摄版本在本包共用此接收类|
|拍摄页返回|检查 scene、当前拍摄模式和 commentShotBackUrl|有指定回退目标的分支可以通过 RouterService 打开该地址，不能一律按回到商品详情处理|
|视频编辑返回|VideoEditPreviewFragment.V 检查编辑状态 T|T 为假直接结束。否则展示底部双按钮确认对话框，左右动作分别绑定 d、e，不在弹出时自动丢弃内容|
|发表评价|OrderCommentFragment.cl 的配置弹层分支|读取配置给出的链接、名称及数据，在当前 Activity 中加载，加载提示延迟 300 ms。未见固定领取结果，不能标为必出红包|
|追加评价|AdditionalCommentFragment.Lk 返回 pdd_order_additional_comment|复用评价主体。Gj 对副标题和滚动容器做条件检查，缺少相应内容时回到父类处理|

## 14　好友、通讯录与聊天

### 14.1　好友关系和搜索

|页面|按钮、事件及界面结果|
|---|---|
|好友列表 my_friends.html|FriendsFragmentV2.Zi 委托 Activity 返回。j 检查原始返回地址，地址为空时先调用带场景值 2 的导航辅助方法，再 finish。不能假设总有上一页|
|好友搜索 friends_search.html|FriendSearchFragment.f 设置好友搜索提示词。收到 msg_sync_my_friends_data 时重新读取 my_friend_list_cache_key。此页搜索的数据来源与通讯录页不同|
|自我介绍 friends_self_intro_pop.html|1d3e 提交给 m，记录选择状态、位置标识与列表 ID。0b61 清空输入。06e0 只看到点击记录。0acc 与 06d3 进入同一组 k、o 处理。0b29 先收软键盘再退出|
|申请列表 friends_requests.html|ApplicationFragment.nj 将操作菜单锚定到被操作条目，以条目高度加 20 dp 向上偏移。Yi 先把当前好友传给列表处理，再关闭菜单。关闭菜单本身不能证明好友关系变更|
|通讯录 friends_conatct_list.html|保留包内拼写。右侧图标通过防重复点击检查后，保存当前通讯录到 contact_friend_list_cache_key，再以 pdd_contact_friends_search 打开 friends_contact_search.html|
|通讯录搜索 friends_contact_search.html|收到 msg_sync_contact_friends_data 时更新数据。fj 将不同点击类型分流，其中类型 3 根据 friendShipStatus 是否为 1 构造资料跳转，类型 4 记录 accept 和 contact_search_list，发起接受申请动作。点击和接受成功分开处理|

### 14.2　商家、官方、物流及集运会话

- **商家会话 chat_detail.html、mall_chat.html。** 两个入口共用 MallChatFragment。zl 优先用会话组件返回的非空地址，其次用已保存的备用地址，两者均空才按 mallId 调用店铺辅助方法。消息上的 H5 动作还要求该消息未被 Uj 拦截，且功能配置缺失或允许 action_to_mall。不能把任意消息气泡都绑定到店铺。
- **官方会话 official_chat.html。** onCreate 读取来源页并进行匹配。异常来源存在记录及特定构建下 finish 的分支；不能推断普通用户每次进入都会被拒绝。
- **权益客服 premium_rights_agent_chat.html。** fj 在缺少 ForwardProps 时返回空页面参数。存在参数但 host_id 为空时调用 finish。有效时按 host_id 获取会话信息。
- **物流会话 unique_logistic_chat.html。** 输入面板网格事件要求操作值为整数且存在物流数据。值 4 使用订单号与运单号构造物流目标，记录 266341。值 9 在宿主存在时展示带取消及关闭入口的对话框。头像事件另有展示服务时段、机器人资料和说明的分支，记录 4634413。
- **集运会话 consolidation_chat.html。** Ej 声明 host_id。Aj 将 `hk_jiyun.html?_t_module_name=chat_order_list` 交给高层容器，名称 hk_jiyun，渲染编号 10。该操作打开订单列表层，未看到直接提交订单。

### 14.3　会话设置、地图与媒体

|页面|具体操作|
|---|---|
|商家聊天设置 mall_chat_setting.html|1690 包含开关 1691，按当前提醒类型是否为 type_shield 初始化。1693 包含 1694，按 conversation.isTop 初始化；点击时读取新的勾选状态交给会话置顶处理。二者各自先绑定当前值，再注册监听器|
|动态聊天 moments_chat.html|设置入口记录 2667846，把本方 userId、对方 uid 和 identifier 作为页面参数，转入 pdd_chat_setting.html|
|单聊设置 pdd_chat_setting.html|举报操作打开 timeline_group_chat_report.html，附 other_scid。它打开举报页面，不会在这个方法中直接完成举报|
|位置选择 chat_nav_map.html|未选择有效位置时提示先选择地点。有效时写入经纬度、location_ticket、coordinate_type=5，回传结果码 -1 并 finish。导航按钮另行检查地图组件，再调用 startNavigation。返回按钮交给 Activity|
|消息放大 pdd_chat_message_zoom_in.html|lj 用消息正文填充大字视图并绑定点击，ij 交给宿主返回。此处显示的是传入的消息内容|
|表情详情 pdd_chat_gif_detail.html|bj 在已有弹层对象上调用 dismiss。不能据此认定同时删除表情或关闭整个会话|
|聊天图片 chat_big_image_preview.html|Zi 结束预览宿主。不会在这个关闭方法中改变消息内容|
|聊天合并支付 pdd_chat_combined_payment_v2.html|内部监听 b 通过防连点后将状态 J 取反交给 p，c 直接 finish。系统返回先由 n 尝试接管，未处理才交父类。没有把切换状态解读为发起支付|

### 14.4　消息菜单浮层的关闭与回传

`chat_lego_template.html` 与 `message_box_menu_alert.html` 指向 ChatLegoMessageBoxAlertFragment。

1. 普通结束回调 aj 只结束当前页。需要回传内容时 ej 将字符串写到 back_data，宿主可用时设置结果码 1 后结束。
2. 收到 close_lego_message_box_alert 时先看是否已经关闭。首次处理后设置标记，避免重复结束。
3. 收到进入商品选择页的消息时还要核实页面栈及当前宿主。通过后向商品选择服务传入 isGroup、isInterestGroup、groupId、可选的 groupTag。
4. 侧滑关闭执行父类处理后，若 chat_list.html 满足页面栈检查，还会通知相应页面管理组件。侧滑不走带 back_data 的回传分支。

## 15　动态、互动通知和红包浮层

### 15.1　从动态进入详情和评论

|入口|触发结果|
|---|---|
|互动通知 timeline_notification.html|标题右侧进入 pxq_message_manage_page.html 的动态管理页。语音评论另走 pxq_voice_comment_popup.html。系统返回先记录 5271235 再交父类|
|动态详情 timeline_detail_launch.html|Mj 可以构造带 pr_page_strategy 的 timeline.html 目标。Th、Zj 另有结束当前详情的路径。wk 能将保存的文字写回输入框，不能把回填当作发表|
|评论选商品 timeline_comments_goods_selected.html|0f1c 结束选商品页并设置退场动画。09de 把当前选择上下文交给 o1.m 并记录 3664726|
|评论搜商品 timeline_moments_goods_search.html|193d 经 m 调用 Activity 返回。09e4 经 f 清空可编辑文字，留在搜索页|
|媒体选择 pdd_moments_image_picker.html|0f4d 记录 4805845，根据 customCapturePageUrl 是否为空选择内置或定制拍摄路径。0f55 交给 d|
|预览 pdd_pisces_preview.html|0d39 读取当前分页位置并作用于该项。0ae3 走 q，不能按关闭所有已选图片处理|
|好友选择容器 timeline_friends_selector_container_popup.html|把弹层传入的数据作为 selection，使用 timeline_friends_selection.html 创建选择页。选择页和外层不是两个独立提交动作|
|媒体查看 pxq_media_browser.html|Ej 检查页面仍挂载、Activity 存在且没有结束，才打开传入目标并带上上下文。失败与成功路径都会复位跳转标记|
|简易媒体查看 pxq_easy_mode_media_browser.html|tj 对当前弹层执行 dismiss。未核实所有媒体都显示同一个工具条|

### 15.2　同一容器承载的三个详情入口

下列浮层在 dj 中都构造 `pdd_moments_group_ranks_page.html`，依靠 page_controller_tag 区分内容。`MomentListChildFragment.onClick` 本身为空，具体条目行为需要继续看子控制器。

|来源|page_controller_tag|
|---|---|
|pdd_moments_detail_v2_popup.html|7|
|pdd_moments_detail_popup.html|4|
|pdd_moments_list_friend_detail_popup.html|6|

### 15.3　红包打开、异常与退出

- **红包遮罩 moment_chat_red_packet_mask_popup.html。** ChatRedEnvelopeMaskFragment.b 检查领取结果。存在等待 500 ms 再执行后续动作的路径。若模型要求错误提示，显示返回文字并调用遮罩组件 r。若模型要求对话框，交给组件 o 展示。其余分支可进入 i(true)。这里的 500 ms 与广告关闭无关。
- **红包详情 moments_red_packet_chat_detail.html。** 遮罩的 i 将 detail_data 写入目标参数。详情页 aj、bj 等路径可结束页面，退回不等于撤销领取。
- **动态互动红包 timeline_interaction_red_envelope.html。** RedEnvelopeJumpFragment 的两个状态都为 1 时，显示动态已不存在的提示，提供确认及关闭控件，随后结束中转页。其他情况下调用 b 继续。弹窗构造同时设置了不可取消和允许触摸外部，外部触摸的最终效果需运行验证。
- **红包容器 pxq_red_envelope_container.html。** 系统返回先交父类，未处理时还有委托内部 PDDFragment 的分支。aj、bj、cj 包含结束宿主的回调，不能把容器结束当作交易结果。

### 15.4　星标好友引导

`pdd_moment_star_friend_guide_popup.html` 的 0b29 记录 4935116 并以完成类型 0 退出。19ab 记录 4935115 并回传类型 1。193d 记录 4628840，进入 y(false,true)，附来源 2 并等待后续回调。三者不是同一个关闭动作。

`pdd_moment_star_friend_manage_guide_popup.html` 在数据为空时直接调用 a(0)。可展示时取 tip_text，发送 MOMENTS_PROFILE_STAR_FRIEND_MANAGE_TIP_SHOW，再以 0 完成。实际提示由接收组件呈现。

## 16　营销大图弹窗怎样触发、加载、关闭和跳转

第 5 节主要描述浮标。本章核对两个使用大图与独立关闭按钮的模板。`ActivityPopupV2Template` 用于活动图片，`MarketSimpleV2PopupTemplate` 用于简版营销图片。以下是模板被选中后的逻辑，是否向某个账号下发活动仍由实际配置决定。

### 16.1　从页面进入到出现弹窗

|阶段|检查条件|不通过时的行为|
|---|---|---|
|页面重新可见|PopupManager.notifyFragmentHideChange(false) 向队列投递 loadPopupConfig|只说明重新检查配置，不保证当次一定可见|
|页面被隐藏|清理非持久候选、关闭仍在加载的弹窗并执行页面清理|不能把切到后台算作用户点了关闭|
|候选入队|refreshWaitingPool 清空旧候选，加入新列表并排序|排序后的候选还须经过触发场景和筛选|
|筛选|PopupManager.i 逐项检查。明确过滤的候选会从列表删除，暂不处理的条目可以留下|候选未通过就不会进入图片渲染|
|发起加载|处理器接受候选后，普通候选从等待池移除。occasion 为 2 且 repeatCount 非零的条目不在此处移除|保留只意味着还有再次检查的机会，不能据此认定每按一次返回就重复显示|
|等待素材|通用 load 在满足条件时分别调度加载提示和加载超时。两个时间来自不同配置|超时任务执行时若仍在加载，按 630602 错误关闭。已经展示或结束则不走该分支|
|请求展示|show 只接受 LOADING 状态，随后隐藏加载提示并再次询问宿主|宿主拒绝时以 -5 关闭。通过时切入 IMPRN 展示状态|
|记录展示|onTemplateImprn 标记展示、保存时刻，并把当前弹窗 ID 交给记录组件|加载请求、图片成功、模板展示是三个不同节点|
|页面实际可见|需要处于展示中、协调层允许、业务层允许。部分带全局 ID 的浮层还需宿主容器允许|条件不足时设为 INVISIBLE 并通知不可见。此处没有销毁弹窗|
|关闭后|onTemplateDismissed 从活动模板集合移除此对象|已结束的模板不会再被迟到的图片成功回调重新展示|

### 16.2　两套大图弹窗的前端对照

|项目|活动弹窗|简版营销弹窗|
|---|---|---|
|布局资源 ID|0x7f0c090d|0x7f0c009b|
|主图 / 关闭图|018e / 018c，各自注册监听|018e / 018c，各自注册监听|
|主图来源|遍历 result，取类型为 ELEMENT_POPUP 的 image_url、width、height|params.main_pic、main_pic_width、main_pic_height|
|落地目标|从匹配项取 page_url 存入 jump_url。多次命中时后一次赋值覆盖前一次|使用实体 url。初始化时即检查非空|
|进入加载前的拒绝条件|实体缺失或结果集合无效时关闭|实体缺失、url 为空、参数缺失或校验不通过、主图地址为空均关闭|
|何时允许展示|仍处于加载态且主图已经成功|仍处于加载态，主图与关闭图均已就绪|
|主图出错|上下文有效时以 630601 结束|同样按 630601 结束|
|关闭图片|本次主图加载判断不要求第二张图片成功|未使用自定义关闭图时直接标记关闭按钮就绪。自定义图片失败则设置内置资源 0x7f0700e7，标记就绪后重新检查能否显示|
|展示记录|99508，事件 campaign_popup_impr|98084|
|点主图|99682，enter_btn|98082|
|点叉号|99681，close_btn|98083|

**尺寸换算。** 主图监听重新布局，布局变化后异步调用 adjustPopupArea。两种模板都按 `比例 = h.a() × 屏幕宽度像素 ÷ 750` 计算。主图和关闭图各自的配置宽高非零时，乘以该比例并取整写回布局。配置值为零的维度保持原值。不能直接把素材标注的宽度当作设备 dp。

**两张图片的先后顺序。** 简版弹窗的主图先到，仍会等待自定义关闭图。关闭图先到也要等待主图。自定义叉号失败时保留主图并换用内置叉号，主图失败则没有仅显示叉号的过渡页。回调先检查宿主上下文，已无效时不继续绑定。

### 16.3　弹窗展开后每个热区做什么

|操作|先后顺序|对页面栈的影响|
|---|---|---|
|点活动主图 018e|先记录 99682，合并实验与活动统计字段。有链接时创建带实验上下文的 ForwardModel|经 dismissAndForward 先转发后关闭原层。目标为空时只执行 dismiss(true)|
|点活动叉号 018c|先 dismiss，再记录 99681 和活动统计字段|没有调用主图跳转，不应打开活动页|
|点简版主图 018e|记录 98082，再次检查当前 url。非空则进入跳转关闭分支，空则只关闭|即使创建时检查过链接，点击仍有防空处理|
|点简版叉号 018c|先 dismiss，再记录 98083|当前弹窗关闭，未要求结束宿主|
|点其他视图|这两个 onClick 仅匹配上述两个编号|不能据此把整块透明遮罩写成关闭按钮。是否响应外部触摸还受宿主影响|
|按系统返回|由实际宿主与模板的返回分派处理，通用模板规则见第 5.5 节|没有直接复用叉号的点击编号|

**方法名与执行顺序。** `popup.template.base.e.dismissAndForward(ForwardModel)` 先判断是否已经结束。未结束时先调用 forward，再调用 dismiss(3)。forward 还要求正在展示，满足才设置回调、请求宿主导航并通知确认监听器。原层结束不保证目标页面已经加载成功。该方法也没有等待新页加载完成再关闭的步骤。

### 16.4　完成码与页面栈

`complete(int,Object)` 先判断是否已关闭。若已设置业务完成回调，则把结果交给回调，再执行 dismiss(-8)。只有没有业务完成回调时才继续检查外层状态码和内部模型。外层状态码非零进入错误关闭；结果不是 JSON 对象或无法得到模型时普通关闭。

|内部 CompleteModel.type|通用处理|是否请求打开目标|
|---|---|---|
|0 或未匹配值|普通 dismiss|否|
|1|dismiss(true)|否，不等于已经打开活动|
|2|dismissWithHost|否，同时要求结束宿主|
|3|dismissAndForward|是，保留来源宿主的普通跳转路径|
|4|dismissWithHostAndForward|是，同时要求结束来源宿主|
|5|dismiss(5)|否，倒计时浮层的手动叉号采用该值|
|6|先调用 dismiss(6)，随后落到普通 dismiss|没有看到第二次跳转，不能解释为关两层|

`ToastPopupTemplate` 另走短提示逻辑。onImpr 根据位置选择底部、顶部或居中，非长时长配置回落为短时长。调用系统提示组件后立即结束自身模板，屏上提示依然可以持续到提示组件自己的时限。不应给这类提示增加大图弹窗的叉号或落地按钮。


## 17　营销消息、领红包与返回挽留

### 17.1　消息设置 messages_settings.html

以下按 MessageSettingFragment.g 注册的实际热区区分。商家营销、短信营销、直播通知是独立入口。

|编号|显示或点击条件|目标与返回|
|---|---|---|
|1563 消息盒子设置|点击记录 2593952。已有配置允许且链接非空时优先使用该链接|不满足时打开 notification_box_notify_setting.html，带 pass_value 和 from_page=new_message_setting，请求码 100。子页返回时按请求码重新加载设置项|
|152c 直播通知|视图存在时设为可见并注册 Zi|打开 chat_file_detail.html，page_redirect 为 chat_live_notify_setting，force_use_web_bundle 为 1|
|157c 营销短信|通过 fj 绑定 bj|打开 promotion_sms_setting_page.html 动态模板，模板最低版本 7.12.0|
|1553 配置入口|仅在 sy1.a.i 条件成立时绑定|使用页面保存的动态地址，记录 10558592。没有可靠的固定按钮文字|
|1564 商家营销消息|ab_enable_setting_add_set_manager_82800 开启且视图存在时，显示此行和 0e6c 辅助视图|打开 selfsv_merchant_marketing_message_management.html。这里是设置页入口，并非点一下直接关闭所有营销消息|
|17a6、17ab、17ac|收到开关状态变化时读取新布尔值|分别调用同一管理组件的 a、b、c。此方法中没有启动其他页面，具体开关文案未从该方法确认|

### 17.2　领取转账红包 pdd_transfer_red_packet_receive.html

`RedPacketReceiveFragment` 包含领取详情、返回提示框 RpReceiveReturnDialog 和挽留框 RpReceiveKeepDialog。以下只描述前端界面，点击并不证明到账。

**初始化与主入口。** 数据对象存在、允许挽留且页面根节点有效时，q 找到 15af 并绑定两个回调。主操作 cj 记录 5873471 和手动跳转标识。两个引导参数中有一个为空，就直接进入 m。两个都有时走 fj(true,2009, …)，标记已处理并安排约 20 ms 后进入 m。20 ms 是界面调度延迟。m 在已有任一跳转进行中时返回，避免重复打开。允许跳转则给目标追加 from_account_page_v2=true，使用请求码 2010。部分配置会马上结束来源页。

**系统返回按以下顺序逐项判断，命中即停止。** 每次进入先记录 6010543。

|顺序|当时的界面|结果|
|---|---|---|
|1|返回提示框可见|将该框设为 INVISIBLE，保留领取页|
|2|挽留框可见|隐藏并清空挽留框引用，保留领取页|
|3|引导尚未处理，两个引导参数均存在|调用 fj(false,2012, …) 并消费本次返回。在本包该方法里 false 分支仅见标记变化，不能写成必然打开引导页|
|4|没有可用的挽留框|调用 l。已有跳转则忽略，备用地址为空时结束页面，否则给备用地址加来源参数，以 2011 打开|
|5|已有可用但未显示的挽留框|设为可见，记录 5874204 与 5874202 两项展示，本次不离开原页|

|挽留框动作|实际回调|
|---|---|
|点击对应 5874202 的按钮|记录 STAY 场景点击，调用 RedPacketBaseFragment.b，最终 finish|
|点击对应 5874204 的按钮|记录点击后调用父类 f，清空挽留框引用。此回调没有直接打开链接，也未调用 finish|
|子页面以 2009 返回|读取可选 widget_guide_result 后安排 20 ms 延迟继续 m|
|子页面以 2010 或 2011 返回|用户仍登录且本页记录了进行中的跳转时，如有后续地址则先路由，再结束来源页|

**容易混淆的操作。** 挽留框已显示时第一次按返回仅收起浮层。下一次返回重新走上表，可能转向备用链接。回调记录使用 STAY，并不保证两个按钮都让用户留下。

### 17.3　红包关联页面

- 聊天红包支付 `pdd_chat_hong_bao_pay.html` 的 aj、ej 可结束页面，系统返回设置退场动画后交给父类。动画播放完成不能当作支付成功事件。
- 跟买红包详情 `follow_buy_red_packet_detail.html` 在重建场景会尝试恢复 KEY_STATE_PROP。页面装配 follow-buy-redpacket-detail-new 模板，将业务参数和包含 sender_id 的用户信息分别传入，模板内部领取按钮未在本地宿主中确定。

## 18　商品、搜索与账号页面的补充操作

### 18.1　图片与收藏

|入口或控件|点击以及回退逻辑|
|---|---|
|评价相册 1378|若当前图片尚未选中且已达到允许上限，显示包含最大数量的提示并返回。否则切换当前项的选中状态。达到上限仍可取消已经选中的图片|
|追加评价|AdditionalCommentFragment.onCreate 在进入父类初始化前标记追加模式，页面编号切换为 10042，来源为 additional_comment。与普通发表页共享的组件可能按该状态改变行为|
|图片结果 dp_search_result.html、sjs_search_img.html|NewImageSearchFragment 中 09c3 记录动作后检查宿主再交给返回组件。0d47 与 178e 调用 Dk。容器不存在则返回，已在顶部不重复滚动，否则用 300 ms 动画把当前纵向偏移归零|
|同地址的备用搜图类型|ImageSearchBackUpFragment 的 09c2 经 Zi 调用宿主返回。044c 经 aj 明确打开 index.html。回到首页和退回来源页是两条路径|
|商品收藏工具图标|FavListNewFragment 内部监听 e 要求图标与关联组件存在且图标可见。点击记录 7084533。面板已开时隐藏并切回原图标，否则换图标、显示面板并发起后续加载|
|上新媒体浏览|FavArrMediaBrowserFragment.onPageSelected 在父类处理后通知当前媒体适配器页码。拖动退出还读取目标位置的视图属性，不能把滑图与拖出画廊当作同一动作|
|商品图片集 comm_pictures.html|CommentChosenPicsFragment.d 要求有效的页面参数。参数字符串为空时结束。否则解析 goods_id 和 sku_data_key，后者缺失时为 -1|
|规格图集 pdd_photo_goods_sku.html|系统返回先调用 aj(1,0,0,true) 处理退出，再调用父类返回。该路径未出现确认规格或下单动作|

### 18.2　店内搜索从输入页到结果页

1. `mall_search_result.html` 是 MallSearchFragment 的接收地址。历史记录以 Mall_Search_History_ 加当前店铺 ID 作为键，清理路径只移除对应店铺的条目。
2. kj 接收搜索动作后调用 b 隐藏软键盘，再延迟交给结果页处理。来源参数为 2 时记录 98611，其他情况记录 98617，附关键词和默认排序。
3. `a(String)` 拒绝空字符串。有效时重新生成 list_id；当前词与原候选完全相同时复用其 search_id，否则传字符串 0。
4. 打开 `mall_new_search_result.html`，请求码为 0。参数包括 mall_id、msn、current_query、propParams、list_id、优惠信息及合单模式。存在关闭转场动画的分支。发起路由后重置暂存的 search_id。
5. 返回输入页时 sj 读取 search_bar_content。非空则回填，空值清空搜索栏。不要将返回时的回填当成再次提交。

### 18.3　登录、资料与退出建议

|页面|按钮与条件|
|---|---|
|market_login.html|MarketLoginFragment.onCreate 立即转到 login.html，要求 Lego v8、最低版本 5.71.0，并带 pr_skip_native=1，随即结束中转页。没有独立的一套登录按钮|
|account.html|未登录时跳 login.html 并结束账号宿主。已登录且登录类型是微信时进入 c。其余类型弹出带取消、确认及关闭的提示框，确认监听 a 可打开登录页|
|login_exchange_account.html|0f31 委托宿主返回，0d1b 调用 d。系统返回有把 what 和 extras 回传给消息组件的分支|
|international_phone_login.html|0f31 在 LoginActivity 内调用返回，并通知控制器。19c3 打开动态生成的目标，记录 2665980。号码整理分支会去掉空格再回填并设置光标|
|personal_profile.html|同步资料的两个回调都会显示同步中提示并记录 4971726。一个按当前数据进入 n 或 vj(null)，另一个指定 WX 作为同步来源。取消监听 o 关闭弹框|
|profile_crop.html|除第 8 节的确认、取消按钮外，系统返回还有设置结果码 0 再结束的分支。上层应区分取消与成功取得图片|
|setting.html|退出建议框内部监听 c 从左选项取目标及统计编号，打开地址后 dismiss。监听 e 按传入选项计算地址。点建议按钮并不直接证明账号已经退出|

### 18.4　网络诊断 pdd_network_diagnose.html

- 19ab 对应默认诊断入口，Yi 先检查当前状态，再显示检查中文字、重置界面并启动默认任务。
- 19d2 对应自定义模式，切换时隐藏原区域。首次按需加载输入布局，绑定输入框 06da、操作文字 19d4 和图片 0b5d，标题改为自定义模式。
- 19d4 进入 Zi。输入为空只显示提示，非空才切换为检查中并交给处理组件。标题返回调用宿主 onBackPressed。以上仅核对界面，未执行网络诊断。


## 19　通用弹窗、通知确认框与权限提示

### 19.1　弹窗装载失败时用户看到什么

|页面|初始化|点击、返回与失败|
|---|---|---|
|popup_dialog.html|HighLayerDialogFragment 检查安全模式、恢复状态和模板。安全模式计数大于零、携带恢复状态、找不到原模板或模板已不在 LOADING，都直接结束窗口|宿主就绪才创建 uni_popup 子页。子页加载失败走 630600，并结束对话框。窗口还会根据系统栏占位调整内容边距|
|uni_popup.html|UniPopupFragment 在 1ea0 位置装载目标 Fragment。目标无法解析时用 630603 关闭并清理|返回时若弹层上下文缺失则不消费。普通路径交给内部页，启用了模板代理的路径交给对应模板。不能把所有返回键都绑定成关闭整个应用|
|market_permission_request_highlayer.html|1364 显示本次传入的说明文字，给 1361、1362、1360 注册监听后请求展示|1360 和 1361 以类型 0 完成，1362 以类型 1 完成。尚未验证后续系统授权结果，界面记录不能代替权限状态|
|timeline_send_moments_panel_popup.html|按动态条目创建面板单元，并将对应数据作为 tag 绑定。引导信息经主线程更新|接收 moments_ugc_publish_popup_dismiss 时进入关闭处理 b。其他消息不会命中此分支|
|pdd_moments_remind_friend_detail.html|以单独标记记录是否已处理过返回|首次返回将标记置真，执行 a 并消费事件；再次返回才交父类。不能把首次按返回直接算成已离开详情|

### 19.2　消息盒子删除全部

本段补充第 13.1 节非消息组 1 的菜单分支。`NotificationBoxFragment.f → wj → Tj → oj → s` 可按以下顺序核对。

1. 宿主上下文有效且未快速重复点击时，优先用当前 ViewGroup 作为菜单锚点，否则回退到预先绑定的容器。两者都不存在则不弹。
2. 点“删除全部”时先读列表条数。适配器为空或条数为零，只提示没有消息。存在条目才展示第二层确认框。
3. 按消息组选择物流或订单对应的确认标题，附说明、删除、取消和关闭按钮。该框明确禁用常规取消与触摸外部取消。取消或关闭没有绑定删除确认监听。
4. 只有确认按钮进入 oj 再调用 s。已有处理任务时忽略重复确认，否则先置处理中标记，再将当前分组交给异步处理。这里不把发起操作写成删除成功。
5. 长按消息是独立入口。若存在长按处理组件就转交 c(view)，否则直接消费手势。没有依据把任意长按解释成直接删除。

## 20　补齐店铺、动态图集和社交入口

### 20.1　店铺列表状态

|页面|可复核的操作逻辑|
|---|---|
|plant_grass_page.html|PlantGrassFragment 构造器直接调用 FavoriteMallNewArrivalFragment。未覆盖回顶和返回，因此在使用相同控件时继承 0969 平滑回顶、隐藏入口及返回前记录滚动位置。不能由继承关系推断每个内容卡都复用同一广告链接|
|comm_mall_cate_view.html|MallProductSortFragment.onLoadMore 在 D 为 0 时直接结束，否则基于当前分类状态调用 hj。成功渲染时清除错误态，调整标题高度，条目数超过当前模式阈值 1 或 2 才启用滚动。Yi 结束当前宿主|
|mall_search_result.html|提交前先隐藏键盘，延迟取自 app_mall.app_mall_fix_white_screen，默认 100 ms。第 18.2 节的跳转在延迟任务中执行|
|mall_new_search_result.html|回顶动作 aj → l 同时把外层滚动和内部商品列表置零。适配器允许时再从起点请求一批 20 项。到底加载先检查 H 是否为零；重试按钮直接按当前状态重新加载|
|店内搜索结果返回|i(true) 回传空的 search_bar_content，i(false) 回传当前词。两者均设置结果码 1 并结束。dj 明确走 true，因此从该操作返回时原输入框会清空|
|店铺评价图集 mall_comment_browse.html|回复区域按 notShowReply 决定是否显示。14d8 还要求 tag 为评价对象。未登录先去登录，已登录分支才携带评价、内容和商品编号继续|
|上新媒体 fav_arr_media_browser_fragment.html|拖出时媒体组件不接管则走默认退出动画。允许转场且能取得来源图位置时按原位置执行动画；否则通知媒体组件结束，避免强行飞向不存在的缩略图|

### 20.2　动态和社交操作

|页面|交互|
|---|---|
|timeline_user_profile.html|到底时先看当前内容是否还能加载。主内容不满足条件但可显示推荐好友时，读取 RecFriendsListInfo 并请求相应列表。两种均不满足则返回|
|friends_self_intro_pop.html|系统返回检查 CustomPreviewFrameLayout。预览正在接管时先关闭预览并停留，其他情况交父类；0b29 则直接收键盘并结束|
|moments_send_red_packet.html|0f31 通过防连点后结束。1cb9 在两种金额输入模式间切换，一条路径回填原金额，另一条在数量大于零时按份数换算并更新光标。1d3e 先检查输入和提交状态，异常显示不同提示或阻止重复操作。通过检查才委托后续处理|
|pdd_moments_social_capture.html|1680 先判断视频数量是否超限，超限只提示。当前处理组件占用时不重复触发。167d 有独立忙碌检查，0f4e 进入 s，0857 记录 4806263 后进入 l。后两项未核实图标语义|
|pdd_moments_video_preview.html|0ae3 将操作交给宿主组件；19a9 依次交给 aj 和 bj，使用当前媒体状态。两者执行路径分离，不把预览按钮推定为已经发布|
|pdd_moments_rec_history.html|以 page_controller_tag=9 装载 pdd_moments_group_ranks_page.html，子页创建成功则加入 0800，失败直接 finish。此处补齐第 15.2 节的第四种来源|
|pxq_hq_review_goods_media_browser.html|回调解析 hq_review_content_text、hq_review_goods_info 等数据，另有 need_transcode 标记。媒体信息更新不等于商品卡发生点击，当前没有核实所有图片都有购买按钮|
|pdd_social_add_friends_share_guide.html|下拉刷新调用 a(false)。加载更多需要有效的加载组件与下一页数据，否则停止加载。请求码 1234 返回且资格判断通过后才重新向页面组件请求更新|

## 21　直播、视频编辑和媒体浏览

### 21.1　播放、退出与恢复

|页面|用户动作与可见结果|
|---|---|
|live_room.html、moore_video.html、moore_video_goods_ad.html|三者的外层画廊关闭逻辑见第 12.1 节。进一步确认其中两条 500 ms 延迟任务 c.run 和 d.run 最终都调用 Em。不存在必须等待半秒才能点击的判断|
|single_live_room.html|PDDLivePlayFragment 收到 live_secret_man 时要求 message_data 存在，再更新昵称及头像，字符串 null 被转为空。页面停止时会检查连麦状态，默认未连麦状态直接返回，不对所有场景强制执行同一清理|
|moore_pic_text_detail.html|返回时询问内部图文组件。若 pic_intercept 为真，则把图文进度、当前图索引和播放器位置回传给上页，结果码 -1，随后 finish。未拦截或解析异常走默认返回|
|live_publish_end.html|恢复时从参数取 showId，构造 live_end_detail.html，附 _pdd_fs=1，部分配置再附 _pdd_sbs=1。将详情子页装入 1340。展示结束详情不会重新开启直播|
|video_container_common.html|关闭监听记录 4251122。页面仍挂载时先通知宿主返回，再调用 finish。拖动退出是另一条手势路径|
|comment_media_browse.html|返回时若有动态照片信息及宿主，先把 live_photo_info 序列化回传并设置结果码 -1，随后结束。没有该数据时也执行结束步骤|
|pdd_comment_video_play.html|196d 直接 finish；该入口只结束播放器，未执行发表评价操作|

### 21.2　选素材、拍摄和进入编辑器

|页面|按钮及跳转条件|
|---|---|
|pdd_comment_camera_album_browser.html|0151 与返回键携带当前选择退出，1378 切换选中并检查数量上限，详见第 13.3、18.1 节|
|pdd_capture.html|返回优先交给当前相册子页。若是 AlbumVideoAndSmartAlbumFragment，调用其 a 并消费返回；其他支持接管的子页可自行处理，剩余情况交父类|
|pdd_capture_select_video_v2.html|裁剪分支携带 Bundle 打开 pdd_edit_crop_video_fragment.html。进入发布分支则打开 video_edit_publish.html，附 _pdd_fs=1 和 from_gallery_container=1。返回时存在向调用方回传 onBackPressed 的路径|
|pdd_vk_common_lego_album.html|0e82 结束。14a5 在任务已经进行时返回，否则先隐藏原区域，更新加载动画并调用 d 继续处理|
|pdd_live_publish_cover_crop.html|所有按钮先做 700 ms 防连点。0b4d 退出，10d2 交给 g。0413 检查裁剪图和缩放状态，尺寸不足或宽高不符合要求时提示并停留，通过检查后再按状态选择 d 或 c|
|video_edit_publish.html|内部关闭监听可以直接 finish。系统返回另行检查 N、宿主和导航栏高度。部分情况下直接消费返回，不强行离开编辑器|
|pdd_vk_mix_video.html|内部监听 c 含结束页面的路径。d、f 将当前操作标记复位，分别记录 5458679 和 8242290，不能仅由这两个记录判断视频已经发布|
|upload_goods_list.html|本包 GoodsListFragment.initView 直接返回 null。仅凭路由无法还原可点击的上传列表，不将通用商品列表强行套用|

## 22　其他会话、扫码与账号细节

|页面|按钮或回调|
|---|---|
|pdd_chat_live_expert.html|会话资料存在时，取 uid 作为 userId，附 identifier，打开 pdd_chat_daren_userinfo.html|
|pdd_chat_daren_userinfo.html|bj 调用宿主返回。举报入口 dj 打开 timeline_group_chat_report.html，附 type=2 和 uin。弹层回调 ej 只关闭，fj 关闭并将对应开关复位为未选|
|chat_detail_ddmc.html|会话资料存在时 d 打开 ywgnpxpt.html，目标模块 vgt_mall_list，来源 ddmc_user_chat，记录 2012074|
|official_ticket_chat.html|缺少页面参数时返回空会话配置。有参数时取 host_id，值为空则结束页面。与普通店铺聊天的 mallId 分支不同|
|unique_logistic_chat.html|补充第 14.2 节。网格值 9 的文案是确认结束人工服务。弹出确认框不等于服务已结束，用户还可取消或关闭|
|my_qr_code.html|onRetry 显示深色加载提示后调用 f 重新加载二维码，场景字段为 PXQ。d 交给宿主返回|
|qr_scan.html|0f16 在特定入口状态下走自定义离开处理，否则 finish。存在非空后续地址时继续交给 Zi。0762 与 0820 共用权限检查，而 08af 进入图片识别路径|
|history_profile_photo.html|0ae3 结束头像浏览。另有 Yi、Zi、aj 直接结束宿主的路径。未在这些关闭方法中执行更换头像|
|international_phone_login.html|1d44 先检查协议状态，未满足时显示确认框并停止本次处理。满足后整理号码、校验区号，区号异常只提示。06d6 请求输入焦点。0297 每次将 WhatsApp 营销选择取反、记录 10355533 并更新页面，和登录提交按钮分开|
|login_exchange_account.html|尚未完成且页面仍挂载时，返回可以发送 LOGIN_CANCEL，并附本次动作标识及 extras，再进入普通返回|
|yzm_receive.html|1af7 展示带确认、取消和关闭的对话框。内部监听 f 进入 d，g 先改变控制器状态再调用 d。未将关闭提示解释为已完成验证|

## 23　钱包页面的界面导航

这里记录页面间的展示、返回和取消。任何结果码只代表相关页面回传的操作结果，不能单凭结果码判断扣款、到账或账户变更。

|页面|界面行为|
|---|---|
|transac_wallet.html|WalletHomeFragment 在宿主可用时转到备用地址，保留原地址查询参数并附 fallback_from_native=1，然后结束当前外壳|
|transac_wallet_cards.html|BankListFragment.bj 要求新卡资料和宿主同时存在，才加载名为 wallet_added_card_rebind_pop 的选择弹层。缺少任一项不弹|
|transac_wallet_settings.html|1f9a 打开 wallet_passwd.html，type=3。1f4f 打开 transac_wallet_safety_setting.html，传 only_bind_foreign_card。1fc0 打开资源中指定的常见问题地址。1d46 在宿主有效且未结束时请求加载另一浮层|
|transac_wallet_recharge.html|1894 在有卡资料时将限额填入金额框并移动光标到末尾。09e4 清空金额。19ab 收起输入板再进入下一步。1fb9 根据关联视图是否可见，在显示输入区域与收起后处理之间切换|
|wallet_pay_landing.html|重试进入 n。系统返回调用 c(3) 并消费本次事件，结束路径存在直接关闭宿主的处理|
|wallet_passwd.html|1258 仅在对应控制器存在时转交处理；1a70 进入另一界面动作并记录 4677166。没有证据把任意按钮视作验证成功|
|wallet_select_card.html|完成选择时以 selected_pay_type 回传所选项、设置结果码 -1 并关闭；取消路径结果码为 0|
|transac_wallet_withdraw_result.html|从参数读取金额、费用和方式用于构造结果页，另有无效上下文时结束的路径。没有在结果页重新发起提现|
|transac_wallet_pattern_lock_settings.html|初始化从页面参数或恢复状态读取 gesture_pwd_status。缺少可用上下文时有提前结束的路径|
|transac_wallet_reset_pwd_choose.html|1a21 交给宿主返回。1f31、1f32、1f33 分别绑定 p、q、T，记录 4613352 至 4613354。三项具体显示名称未核实|
|wallet_select_installment_card.html|选中现有卡后回传选择项和非新增标记，结果码 -1。系统返回在宿主有效时回传 0 并结束|
|transac_wallet_ocr_camera.html|039b 返回。08f6 先检查当前组件能否继续，满足时才通知图片选择完成并记录 4021447|
|transac_wallet_ocr_result.html|05da 要求宿主存在。对输入做空格整理并执行页面校验，允许继续的路径才回传识别结果并结束|


## 24　跨页路由拦截和动态模块边界

### 24.1　为什么点同一直播间有时不会再开一页

`ServiceHub.initRouter` 把 pdd_moore_video_goods_ad 的自定义拦截器注册为 GalleryRouterService。注册服务、匹配 URL、真正阻止跳转是三件不同的事。

|条件|处理结果|
|---|---|
|页面栈功能未开启、没有 ForwardProps 或地址为空|onPageIntercept 返回 false，本服务不阻止外层路由|
|开启同直播间检查，当前栈顶与目标地址都匹配直播地址配置|解析两个页面参数，比较 room_id。相同则显示提示并返回 true，不重复打开。默认提示为“当前已经在该直播间”|
|未判为同一直播间且目标不匹配音视频容器配置|返回 false，不强制切换播放器状态|
|目标属于音视频容器范围|根据视频、回放和直播分类通知播放页管理器，再返回 false。即使执行了管理器动作也不代表拦截了导航|
|页面参数解析异常|记录异常后返回 false|
|仅调用 onFragmentIntercept|此实现直接返回 false|

默认的直播地址匹配清单不含 moore_video_goods_ad.html，默认的音视频容器清单也没有该字面地址。不能因为两者注册了相同服务就断言视频商品广告一定触发同房间提示。是否命中还受实际地址及下发配置影响。

### 24.2　直播封面操作框

`iw.b.onClick` 要求宿主 Fragment、Activity 存在且 Activity 未在结束。三处点击共用这一前置检查。

|按钮|动作|原层与返回|
|---|---|---|
|1941 拍摄封面|先执行已注册的准备回调，再打开 pdd_live_publish_cover_shoot.html，请求码 4436|关闭操作框，记录 3817014|
|1a79 从相册选图|g 再检查宿主，调用 fw.b.b 打开 MultiImageSelectorActivity。隐藏拍摄入口，最多选一张，隐藏提交按钮|关闭操作框，记录 3817015|
|19ec 取消|直接 dismiss|不启动拍摄或选图|

### 24.3　视频发布还是图文发布

`CaptureCameraAlbumV2Fragment.Ij` 默认构造 `video_edit_publish.html?_pdd_fs=1&from_gallery_container=1`。只有下列条件同时通过，才改走 `video_edit_pic_publish_dex.html`，保留前述来源参数，并把 shoot_type 设为 33。

- 允许全图片素材进入图文编辑器的开关开启。
- 当前编辑类型不为 12。
- 图片列表多于一项，且图片数与全部已选素材数相同。
- 当前内部模式值为 1，附加条件 g() 也通过。

因此，仅选一张图或图中混有视频时，不能从这个分支进入多图编辑器。裁剪入口另走 pdd_edit_crop_video_fragment.html，不能把它当成发布成功页。

### 24.4　模块过渡页和未内置的按钮

`plugin_transition_page.html` 的 DexTransitionFragment 在模块接管时优先调用模块自己的 onBackPressed，否则交父类。点重试时，支持本地重试的模式先收起错误态并展示加载状态。已有模块界面就更新模块界面，否则由过渡页显示透明加载提示。随后通知可用的加载组件继续处理。

REA 读取 `DFrameworkConstants.b` 后，可将第 9 节中未直接给出接收类的下列路由定位到动态模块。表中最后一列明确说明能核实到哪里，未把插件名反推成内部控件。

|页面|登记模块|本包可确认的边界|
|---|---|---|
|pdd_live_publish_cover_shoot.html|pdd_videoedit_plugin|能确认 1941 发起拍摄及关闭选择框，无法确认模块内部重拍、闪光灯和确认按钮|
|video_edit_publish.html 的 video_edit_publish_dex 类型|pdd_videoedit_plugin|同 URL 还有本地编辑器。该插件分支不能直接沿用本地返回逻辑|
|video_edit_pic_publish_dex.html|pdd_videoedit_plugin|进入条件见第 24.3 节，未取得编辑器内部排版及发布确认回调|
|pdd_edit_crop_video_fragment.html|pdd_videoedit_plugin|能确认相册携带参数进入裁剪，未取得裁剪手柄和确认按钮的内部回调|
|transac_wallet_idcard_upload.html|wallet.idupload|登记为证件照片上传，未取得插件内部按钮|
|wallet_photo_browser.html|wallet.idupload|与上传页共用模块，登记为照片预览。未证实删除和重拍是否同时可见|
|transac_wallet_safety_setting.html|wallet.safetysetting|能确认支付设置 1f4f 发起导航，内部开关以插件为准|
|transac_wallet_money_privacy.html|wallet.safetysetting|登记为同一设置模块的独立入口，未证实其默认选中状态|
|transac_wallet_digital_cert.html|wallet.digitalcert|确认数字证书页面登记，未取得页面内部操作监听|

另有本地 `transac_wallet_pattern_lock.html`。1c10 按当前状态分组记录，状态 1、3、4 使用 4402486，状态 2 使用 4402489，随后交给同一处理方法。仅据该记录不能认定用户完成了任何设置。

### 24.5　如何定位仍未确认的按钮

先用第 9 节查 URL 和接收类，再以控件编号查第 6、8、12 至 24 节。第 10 节只说明模板声明过哪些组件。未在点击方法中匹配到的布局节点不视为可操作按钮。本次仍不能从单个安装包还原全部远程活动、动态插件及按账号下发的弹层素材，也没有验证真人账号的展示次数、成交或领取结果。

## 25　动态插件从点击入口到实际转交

第 24.4 节列出的插件路由进入 `DexTransitionFragment` 时，先按目标类型选择过渡界面。以下为 REA 在本包中追到的宿主行为。插件自己的拍摄、裁剪、证件上传及设置页控件仍需对应插件实现才能确认。

### 25.1　过渡页控件和返回

|入口或操作|判断与界面效果|
|---|---|
|进入插件路由|从 `router_props` 取 type。若存在 `<type>_plugin_transition`，注册页面回调并采用该服务的 `initView`。服务存在且 `enableLoadCompId()` 返回假时，宿主不在 `onActivityCreated` 主动开始加载。|
|默认过渡页|布局 `0x7f0c090c`，标题 `tv_title` 取路由配置。`0x7f0907e2` 和 `0x7f090ae3` 是两个独立点击区，均直接 `finish()`。未确认两个区域各自的图标。|
|系统返回|定制服务存在时直接返回其 `onBackPressed()` 结果，否则交给父类。不能用两个点击区的行为推断定制页一定关闭。|
|错误页点重试|`ii.a.z()` 开启时先撤下错误层，恢复定制加载态或默认透明加载层，已有助手则重排超时任务。无论开关状态都再调用 `c()`，没有组件配置或组件 ID 为空时返回。|

### 25.2　何时继续跳转，何时停在错误页

1. `a()` 保留原请求码，给目标参数补 `has_intercept="true"` 和 `trans_router_time`。原参数无法解析时新建对象并带回目标 URL。按 type 查组件映射后才设置标题、注册监听、创建 `ai.d` 跳转助手。
2. `DexTransitionFragment$a.d` 在主线程先隐藏加载层，再核对回调组件 ID。配置不存在或 ID 不一致时停止。匹配且配置位 `f58135b` 为真时直接通知助手继续。其余配置仅在状态字符串为 `200` 或 `300` 时置成功标记并继续，其他状态置失败标记，默认页显示错误态 3，定制页在回调引用存在时调用自己的错误视图。
3. `ai.d` 的两条定时路径共用 `d_framework.delay_time`，默认配置 1500 毫秒。`waitTojump` 到时会把原 Activity、URL、参数包、组件 ID 和请求码转交路由。提前收到继续信号时先移除等待任务再转交。`timeOutJump` 到时调用 `bi.b.i`，该任务体没有直接转交 URL 的调用。不能把 1500 毫秒写成所有插件必定打开的时间。
4. 页面停止时移除等待任务，满足 `ii.a.z()` 和组件适配条件时也移除超时任务。销毁时把当前成功标记传给定制服务。以上只能确认转交条件，无法证明插件首屏已渲染。

## 26　地址列表动态操作表

`AddressLegoFragment.h` 加载 `pdd_address_list_lego.html`，注册动作 `2091`。`AddressLegoFragment$b.a` 要求至少两个参数，第一个为操作号，第二个为对象。业务数据取 `param`，渲染数据取 `params`，回调取 `complete`。下表用功能标识按钮，实际文案和顺序由模板决定。

|操作号|用户操作或模板事件|宿主执行结果|
|---|---|---|
|9|编辑或补全地址|`pj` 取 `address` 并以模式 1 打开表单。`type=0` 时检查可用粘贴内容，其他值设置补全地址标题。|
|10|新增地址|`ij` 以模式 0、空地址打开表单。`addresses_size>0` 才传数量。新增与编辑都传深色模式，`d90.b.k()` 开启才传 `extra`。读取粘贴内容的分支要求内容非空且记录长度小于 10000。|
|5|确认选择|`M` 在 `address_gift_status=1` 时只回传该状态和选择标志。普通路径按 `selected_address_id` 匹配，未命中则取遍历中记录的默认地址。没有默认项时结果对象可为空。回传选中 ID、结果对象、地址列表和选择标志。|
|6|关闭|`cj` 在宿主有效时调用 `finish()`。操作 5 只设置结果，不能把设置结果与退出合并为一次必然发生的动作。|
|0、1、2|读取、更新及保留操作|0 经 `e90.a.l().a` 异步回调，1 经 `hj` 处理地址缓存和默认项，2 调用本版空方法 `g()`。|
|3、4、7|提供模板数据|3 回传 `secret_value`、`encode_value`，4 返回 `list_id`，7 经 `nj → ej` 转交异步结果。|
|8、11、12|页面内部事件|8 传渲染、点击标志与渲染编号，11 分派给 `d(param)`，12 在监测开关开启且存在 `monitor_dic` 时读取消息。未确认这些事件有独立可见按钮。|

**从表单返回**　`onActivityResult` 仅在请求码 1010、结果码 −1 且有返回参数时进入处理。`fromFlag=0` 回传 `operation=0` 和地址，`fromFlag=1` 更新当前地址及 ID 后回传 `operation=1` 和地址。其他标志直接返回。工厂或回调节点缺失时不调用模板函数，取消返回也不触发这两条成功回调。

## 27　商品详情动态弹层

### 27.1　拼团列表、选团与二次确认

`zl1.i0.t3` 按 `g3.I()` 在动态列表与原生列表间选择。动态版 `s3` 要求 Activity 有效且有 `CombineGroupResponse`。原生版用布局 `0x7f0c0795`，展示时启动动画并记曝光 4265018，关闭时恢复对话框辅助状态。

|触点|实际处理|
|---|---|
|原生关闭区|`j3` 记录 4265021，关闭对话框，商品模型存在时携商品 ID 调 `ul1.k1.a`。|
|动态列表返回|`l3` 把空回调对象视为 `close`。非空对象缺 `action_type` 得到空串，不走关闭分支。明确 `close` 时执行商品收尾回调。`join_group` 需成功解析 `action_data` 才进入 `q3(group,false)`。|
|选中拼团行|上下文无效、快速点击检查命中或团数据为空时不继续。`q3` 的布尔参数为真才额外记录 4265020、类型及按钮描述。动态列表传假。|
|类型 0|先记 99805 和团 ID。商品模型存在且 `ul1.x0.H` 成立时优先交给 `ul1.x0.p`。否则按下述条件选择本页处理或团详情。|
|类型 1、2|1 调 `ul1.e1.j`，来源 `local_group`、编号 382674。2 调 `ul1.e1.c`，编号 388659。均随后关闭列表。|

类型 0 在 `f35396k≤1`、商品模型与所属 Activity 存在且 `f35398m=false` 时进入本页处理。`fVar.D()` 成立且 Activity 有效时直接调 `ul1.e1.a` 并关闭。否则转 `kj1.k.n3`。不满足本页条件且团 ID 非空时打开 `group7.html?group_order_id=…&ts=…`，时间戳取当前时间，随后关闭。团 ID 为空时跳过路由，仍执行关闭。

`kj1.k.p3` 再校验 Activity、团对象及 `f35396k`。通过后先收起旧对话框。配置标志 `f35408w=1` 且配置对象和 URL 有效时加载指定模板，注册动作 2055。否则加载 `goods_detail_lego_join_group_popup`。默认模板完成时，只有 `open_group=true` 才经 `zl1.i0$a.a` 进入 `ul1.e1.a`。空对象、缺字段和假值均走 `b()` 的商品收尾逻辑。不能把关闭二次确认计作拼团成功。

### 27.2　收藏与开启通知提示

`kk1.l.g` 对当前收藏状态取反。商品 ID 为空则停止。未登录时显示登录提示，携 `goods_id`、目标 `liked` 和动作码 18976 进入登录流程。已登录时比较上次点击时间，短间隔内忽略重复请求，通过后才执行 `m`。

`kk1.l$a.onResponseSuccess` 收到空响应、`has_qualification=false` 或页面有效性检查失败时，回到 `f` 的普通反馈路径。具备资格且页面有效才加载 `fav_remind_open_notification_pop`。`g3.m2()` 开启时先记录 `open_fav_notification_lego` 时间。此处记录发生在调用展示之前。未从该回调确认弹层内同意、拒绝、跳系统设置或关闭后的频控。

## 28　首页推送弹层与直播引导

### 28.1　首页快捷入口推送

- **触发检查**　`lc0.d.k` 要求 Fragment、Activity、非空 `highlayerUrl` 和 `homePushInfo` 均存在，且页面已恢复到前台。`x()` 开启时，当前秒数减去普通推送与返回推送最近曝光秒数的较大值，差值小于或等于 10 都拦截。两种场景会相互影响。
- **显示**　用下发 URL 和数据创建 `pdd_home_quick_entrance_pop`。`delayLoadingUiTime(500)` 控制加载提示，未发现 500 毫秒自动关闭逻辑。模板复用开启时，标识相同且已有内容则复用，否则有新内容才更新 `back_push_template_info`。缺内容仍可继续调用 `loadInTo`。
- **曝光**　仅 `x()` 开启且场景为 `back_push_banner` 时选 `last_back_push_show_time`，其余选 `last_push_show_time`。`lc0.d$b.l` 收到 `IMPRN` 才更新秒级时间并异步保存。加载调用抛异常时记录错误 250。
- **关闭**　`A()` 和释放页面引用的 `o()` 都调用 `s()`。无实例或已经 `DISMISSED` 时返回，否则执行 `dismiss()` 并清空引用。此处未提供素材主按钮落地 URL、遮罩点击规则或关闭叉的位置。推送位是否用于商业广告取决于实际素材。

### 28.2　直播随机连麦、PK 邀请与规则

`hu.f.R1/W1` 清空容器，以宽高铺满方式放入初始隐藏的 `lego_live_random_guide` 或 M2 版，填入头像数组、按钮文案、说明片段和玩法后显示。按钮动作 `2057 → Q1 → X1` 在消息为空时终止。仅 `OnMicState.MIC_DEFAULT` 发送 `RANDON_PK_OR_MIC` 并附 `PLAY_TYPE`。其他状态显示连麦中提示。两条路径随后都可记录点击，玩法 0 对应 3116154，玩法 1 对应 4006784。点击量不能直接当作发起成功量。

本地 `assets/template/lego_prompt` 使用暗色遮罩和淡入淡出动画。弹窗顶部有独立关闭区，内容按类型切换。

|可见内容|点击回调|
|---|---|
|PK 游戏规则、下发说明、“我知道了”|主按钮调用 `gM(B)`。|
|PK 标志、“对方主播想再来一局，是否继续PK？”|“继续PK”调用 `gM(C)`，“拒绝”调用 `gN(C)`。|
|两种内容的关闭区|调用 `gL` 并传当前类型。模板内未见遮罩单独绑定点击。关闭与拒绝使用不同回调，是否向对方发送拒绝消息仍待接收端确认。|

### 28.3　直播上下滑引导

`xz.s.k` 为 `lego_slide_guide_m2` 绑定三个动作。以下编号对应模板事件，不能据此推定屏幕上有三个按钮。

- `2100` 处理点击。`TEST_E` 下旧分支切到索引 1，新分支取当前位置加一，源码判断为 `count >= 目标索引`。符合追踪条件时记 1977973。边界索引由分页控件继续处理。
- `2101` 在次数未达上限且有数值参数时，将首参数从 dp 转为像素。缺少分页控件或已有适配器但没有下一项时返回，否则预备下一页并调用时长参数为 1300 的滚动。
- `2102` 未达次数上限时复位滚动。`TEST_E` 增加次数，到上限调用 `l()`。该方法隐藏并移除容器与 LegoView，在主线程清理模板上下文，恢复分页触摸配置，执行并清空结束回调。

### 28.4　动态页面证据范围

本次核对的 APK 含六个主 DEX。`assets/dynamic/index.html` 和 `index_catch.html` 的业务脚本位置仍为 `${bundle.js}` 占位符。`assets/component/com.xunmeng.pinduoduo.web.zip` 仅 904 字节，未见实际页面脚本。以上记录依据本包静态回调与可读模板，未运行远端页面。仅有动作名或路由时，不能据此确定下发按钮的文案、位置、广告投放概率和最终落地内容。

## 29　视频编辑插件与钱包动态页面

### 29.1　视频编辑入口何时改走插件

`PublishgEditNavigationRouteInterceptor.rewriteType` 对 `video_edit_publish` 做二次选择。先看 `ab_use_plugin_default_loading_6940`，默认开启。开启时要求 `exprUseEditPlugin()` 为真，关闭时还要求 `abLoadEditPlugin()` 为真。通过后再检查 `pdd_videoedit_plugin` 是否可用。可用才改成 `video_edit_publish_dex`，否则保留原类型。其他类型原样返回。

|入口或回调|界面与跳转|
|---|---|
|相册视频进入预览|`AlbumVideoAndSmartAlbumFragment.ij` 的导航分支把素材参数包交给 `video_edit_publish.html`，附 `_pdd_fs=1`、`need_preview=1`、`from_gallery_container=1`。是否进入插件由上面的拦截器决定。|
|编辑页等待加载结束|`y10.d.classLoadFinish` 先停止已有心形加载指示。回调状态失败时，页面标志 `N` 为真且上下文存在才尝试显示插件加载失败提示。|
|回调成功但组件复查失败|有上下文时显示加载失败提示，提交失败记录后直接返回，不重新打开编辑页。|
|复查通过|`N` 为真且宿主是未结束的 Activity 时，若原 Intent 存在，沿用 extras 重新打开 `video_edit_publish.html?_pdd_fs=1&from_gallery_container=1`。随后结束当前 Activity。原 Intent 为空时也会走到结束调用。|

封面操作框的相册按钮 `0x7f091a79` 可继续追至 `iw.b.g → fw.b.b`。进入 `MultiImageSelectorActivity` 时隐藏相机入口和提交按钮，最多选一张，`select_count_mode` 与 `show_mode` 均为 0。点击后收起操作框。单选后是否自动裁剪仍需选择器返回链确认。

### 29.2　支付设置页协议入口与状态回写

- **协议按钮**　`PaySettingFragment.onClick → g → wallet.common.util.a.c(null,"1")`。补明第 23 节的 `0x7f091d46` 目标为 `wallet_lego_user_protocol_popup`。无 Activity、快速重复点击或 Activity 正在结束时不加载。模板名 `user_protocol`，默认使用 `wallet_basic_business.html`，URL 前缀可由 `wallet.lego_url_prefix` 替换。该入口只加来源 `from_source=1`，没有传卡对象。其他入口复用构造器时才按非空值附银行代码、卡类型和银行列表。
- **设置变化**　`onReceive` 先把消息交给已有处理器。收到 `onWalletPaymentSettingStatusChanged` 再调用 `h()`，启用延迟加载提示并请求刷新设置，服务编号 100036。未见此消息指定某个开关的最终值。
- **指纹设置返回**　仅请求码 2 且控件处理器存在时，用结果码是否等于 −1 回写布尔状态。成功额外展示 2000 毫秒的开启成功提示。其他结果回写假，不展示该成功提示。
- **钱包照片浏览器**　`ProxyPhotoBrowserFragment` 固定先初始化基础浏览器，再调用 `setWindowTheme`。布局取 `getPageLayoutId`。这两个扩展点的具体实现未在代理类中提供，无法据此给证件照片页添加删除、重拍或确认按钮。

## 30　SKU 选择门店与聊天动态弹窗

### 30.1　选择门店

`SkuShopPickerLegoDialogFragment` 使用布局 `0x7f0c0592`，在 `0x7f090e54` 加载 `sku_choose_store_view.html`。恢复创建时若有保存状态，调用 `dismissAllowingStateLoss`。正常启动应用窗口动画，`vg2.b.t()` 开启且根视图存在时设为屏幕宽度并靠底。初始化数据无法解析或上下文失效时跳过加载。

|模板动作|条件与结果|
|---|---|
|2054 查询地区|至少两个参数，操作号 17 且存在 `call_back` 节点时，把当前地区放进 `regions` 数组返回。参数不符直接返回，不关闭。|
|2055 确认或退出|至少两个参数、操作号 1 且对象非空时，把对象解析为门店结果 `eh2.a` 并保存。随后执行 `dismiss()`。参数不足或操作号不符也会关闭，但不写入新选择。|
|取消、关闭回传|`onCancel` 调用父类后显式进入 `onDismiss`。监听器存在时执行 `a(true, 当前结果)`。第一个参数在该处恒为真，不能用它判断是否选中门店，需核对第二个参数。|

### 30.2　聊天通用模板

`ChatLegoDialogFragment` 创建内容时将 Fragment 放入模板上下文，恢复显示时把窗口背景设为 `#cd000000`。`aj` 收到 `common_dialog_close_click` 才调 `cj`。首次关闭先置标志再 `dismiss()`，后续重复点击直接返回。其他事件也返回 true，但该处理器没有执行关闭或页面导航。

## 31　直播频道的远程浮层、挂件和页面控制

### 31.1　三层各自何时就绪

`gs.p.U/l/r` 分别构建挂件、通用弹层与 H5 层。初始化要求宿主 Fragment 已加入页面且能取得 Activity 与 FragmentManager。以下为模板与原生之间的消息约定，具体运营素材是否属于广告取决于下发内容。

|实例名|就绪或展示通知|原生处理|
|---|---|---|
|`live_tab_h5_high_layer`|`mediaPageHighLayerDidShow`|标记 H5 层已显示，处理该层等待任务。|
|`live_tab_lego_high_layer`|`galleryLegoPopViewHighLayerReady`|置通用弹层就绪标志，将实例交给已连接的页面组件，依次执行并清空 F 队列。|
|`live_tab_lego_pendant_high_layer`|`galleryLegoPendantHighLayerReady`|置挂件就绪标志，分发挂件实例，依次执行并清空 G 队列。|

`P(message)` 在 `high_layer_id` 非空时要求与当前层 ID 一致。缺 ID 时记录异常，调试版另弹提示，但仍返回通过。就绪通知只表明该层已能处理任务，不能证明用户已经看见其中每张广告。

### 31.2　点击、重试和关闭

1. **小财神入口**　`littleWealthGodOnClick` 通过 ID 检查后将场景设为 4，按原 URL 是否已有问号追加 `&show_god=1` 或 `?show_god=1`，交给 `g0`。不会在消息分支直接启动新 Activity。
2. **网络变化**　场景设为 3，进入 `C`。只有宿主 `i0()` 为真、`e1()` 为假、计时值已脱离 `Long.MAX_VALUE` 且 `ef.e.p()` 通过才调用 `g0(原URL)` 与 `X(false)`。网络通知本身不保证弹出。
3. **H5 重新加载**　`g0` 的特殊重建标志为真时清标志、置空旧引用并重新初始化。普通路径遇到 `F0`、H5 已显示或距离记录时间小于重试间隔即返回。通过后先关闭现有 H5 实例，再重建。`live.live_tab_retry_show_lego_high_layer_config` 默认 90000 毫秒，属于重试间隔，不能当作素材的展示时长。
4. **Lego 局部重试**　`X` 要求重试开关开启。传 true 时还检查间隔。两层都就绪便返回，否则只关闭并清空未就绪的实例，再调用初始化。已就绪挂件可在通用弹层重建期间保留。
5. **释放**　`x` 清 H5 状态及 E 队列，移除监听并关闭实例。`A` 销毁通用层桥接、清 F 队列及监听并关闭。`z` 清挂件状态、G 队列与监听，按开关立即关闭或投递关闭任务。上述清理路径无法确定远端素材是否显示关闭叉或允许点击遮罩退出。

### 31.3　模板按钮调用原生的条件

以下来自 `LiveTabHighLayerBridge`。模板可按需调用，表中每项并不代表首屏一定有独立按钮。

|动作|实际效果和边界|
|---|---|
|返回键|`setBackButton` 保存模板回调。没注册时 `onBackPressed` 返回 false。已注册时先安排 300 毫秒后的原生返回，再通知模板并消费返回键。`onBackButtonCallbackSuccess` 撤销定时任务，`handled` 缺省为真，传假立即执行原生返回。超时任务与 `goBack` 都调用 `liveTabService.h()`。|
|切频道|`switchTab` 先向服务传整包数据，`tabId≠−1` 才切页。`selectRefreshSubTab` 使用另一套字段 `tab_id` 与 `jump_params`。|
|消息驱动切页|`setLiveTabPageNotification` 需通过层 ID 检查。时间字段 `set_live_tab_page_time` 非空时须严格大于旧值，缺失时允许执行且记录为 0。开关允许时先传 `intent_data`，再按 `tab_id` 切换。|
|下一条视频|`slideToNextVideo` 将服务返回的布尔值放入 `result`。桥接返回码为 0 时仍需读该字段判断是否翻页。|
|滑动引导和静音|`showGuideSlideView` 仅在图库对象与请求均存在时转发。`muteVideo` 读取 `mute` 和 `time`，缺省分别为 false 和 0。|
|底栏显示与隐藏|两者在 `Q0()` 成立时都返回 60000 并停止。隐藏时传 `query_source`。发布按钮另由 `setLiveTabPublishButtonHidden` 的 `isHidden` 控制，默认 false。|
|消息入口和红点|`updateGotoMessageUrl` 只更新 `jumpUrl`，未在该方法直接打开链接。`clickClearRedNum` 将计数置零。`setRedDotStyle` 可按 `tabId` 设置背景和文字色，默认分别为 `#FFE02E24`、`#FFFFFFFF`。|
|面板开关|`toggleCSPanel` 在服务和请求都存在时传 `open` 布尔值。缺请求也可返回 0，不能据此认定面板已出现。|

### 31.4　直播动画弹窗的返回与最终关闭

`LiveLegoAnimLegoDialogFragment` 创建时订阅消息。键码 4、返回处理标志开启且 `h()` 通过时，调用 `d()` 向模板发送空对象并消费按键。该方法没有直接关闭窗口。收到指定消息且载荷 `uniqueId` 与当前实例匹配时才进入 `m()`。再次通过 `h()` 后，普通模式关闭 Fragment，特殊模式且 Dialog 存在时直接关闭 Dialog，随后通知已有监听器 `b()`。不能从返回键已被消费推断退出动画已经结束。


## 32　首页分类定位与推荐卡二次弹层

### 32.1　外部入口指定首页分类

补充第 1 节。`sm1.p.P` 只在 `jump_sub_page=category` 时先调用 `u0(0,false)`，再将 `opt_id` 放进 `key_home_jump_category_page_opt_id`，发送 `key_home_jump_category_page`。`HomeFragment.onReceive → Bj` 按当前顶部标签列表顺序匹配 ID，空值或未匹配直接返回，重复 ID 取第一个。`c(index)` 先保存索引，只有标签栏存在、可见且分页器已创建才立即调用 `setCurrentItem(index)`。这里没有强制刷新列表的调用，隐藏状态下何时应用已保存的索引仍待确认。

### 32.2　推荐卡点负反馈后何时再弹一层

补充第 5.2 节。`xc.c.V1` 是推荐卡提交原因的路径。它也能处理带广告标识的商品，不能由出现负反馈菜单反推该商品一定是广告。

|触点或状态|前置条件及用户可见结果|
|---|---|
|点击原因|商品、来源、原因对象和宿主回调必须齐全。未登录时转交登录处理并返回，本次不提交原因。|
|关闭评价卡推荐|`ie.a.y()` 开启、原因类型为 2 且 `f114018v=1` 时，走 `W1` 单独提交关闭评价卡配置。成功回调先移除菜单，向宿主回传 `data` 文案，缺失时传空串。|
|其他原因|提交商品 ID、来源、原因类型，有图片时附图片上下文。卡片支持高层弹窗时额外写入 `suppport_highlayer=true`，字段按包内拼写保留。|
|成功响应要求再弹窗|`xc.c$b.onResponseSuccess` 同时检查卡片能力 `f114009m`、`ab_rec_dislike_high_layer_7870` 与非空 `show_highlayer`。满足时创建名为 `dislike_ddd` 的弹层配置，URL 取响应值。调用加载助手后直接返回，本分支未执行普通移除菜单逻辑。|
|普通反馈或构造弹层异常|进入 `X1`。宿主回调存在时执行 `r2` 并通过 `y0` 返回固定的本地反馈成功文案。虽然响应读取了 `tip`，当前实现没有用它替换该文案。|
|服务端错误与网络异常|`onResponseError` 同样进入 `X1`。`onFailure` 则通过 `a0` 返回检查网络的提示，未直接调用 `r2`。仅凭成功提示不能判断服务端是否保存了反馈。|

**展示与关闭边界**　`ie.i.a` 只读取配置列表首项。列表为空、Activity 缺失或 URL 为空时不加载。此处 `display_type` 未传，走构建器 `c()`，`block_loading` 默认为 1，加载提示延迟 500 毫秒。`xc.c.onClick` 绑定的三个区域均调用 `r2`，按开关撤销待执行任务，再从父容器移除卡片菜单。这些点击区属于底层菜单。远端 `dislike_ddd` 自身的关闭叉、遮罩和关闭后是否删除商品，未从该加载助手确认。

### 32.3　首页收到个性化推荐确认事件

`DefaultHomeFragmentDouble.onReceive` 收到 `kPDDIndividuationPopConfirmNotification` 时检查 `ab_home_open_recommend_6910`，默认开启。通过后先调 `i(false)`，仅在 `hasBecomeVisible()` 为真时继续请求开启推荐。负反馈高层开关开启时才取消息里的 `toast`。

`pm1.p.b → pm1.p$a.onResponseSuccess` 将开启状态提交后，若结果为空或成功位为假，居中提示开启失败。成功时优先用非空消息文案，否则使用本地开启推荐提示。这里确认了消息接收端，尚无证据表明第 32.2 节所有弹窗都会发送该消息。

## 33　退款通知、订单详情与支付结果

### 33.1　退款消息卡的两个互斥操作

`ly1.e2.r` 解析消息扩展数据。`ly1.c1.z3` 用同一块可点击区域显示说明和操作文字。两种数据同时下发时，优先展示可见的普通热区，绑定后立即返回。

|展示条件|按钮内容与点击|成功后取址|
|---|---|---|
|`hotAreaInfo` 存在且 `isDisplay()` 为真|说明取 `buttonDesc`，按钮取 `buttonName`。点击整块区域走 `X2 → l3`，以 `mail_order_sn` 发起催商家退款请求。|`ly1.c1$d` 读取 `result.mall_chat_url`，有值才打开商家会话目标。|
|上一条件不满足且存在 `agree_refund_hot_area`|说明取 `preferentialTip`，按钮取 `immediatelySendBackTip`。点击走 `o2 → i3`，携售后 ID 和交易订单号请求立即寄回的下一步。|`ly1.c1$c` 读取 `result.jumpUrl`，有值才导航。最终地址随响应变化。|
|两项均不可用|整块操作区设为 GONE。|不绑定本轮新操作。|

两条路径共用 `p3`。网络错误对象存在时提示无网络并返回。业务成功但目标为空时停留原处，不走失败提示。业务失败且 `show_backend=true` 时展示服务端错误文案，否则显示本地稍后重试提示。以上为通知卡操作，不能据此认定退款已经完成或寄件已经预约。

### 33.2　订单详情远程模板取得的界面参数

`OrderDetailLegoParamProvider.getLdsExtraParams` 在开关关闭时返回 null，开启时返回 `nativeParam`。`a/d/e` 可见长辈模式、导航栏与状态栏高度、支付应用可用性相关字段及上次支付方式等数据。模板可以据此调整排版和支付入口。参数提供器没有给出取消订单、申请退款、再次支付或确认收货按钮的显示表达式，不能把某个支付应用字段直接当成按钮可见性。

### 33.3　钱包 OpenSDK 支付结果页

`DDPayResultFragment` 使用布局 `0x7f0c0982`。此处只覆盖 OpenSDK 结果页。

- **金额区**　`12b8` 控制整块，`12b9` 显示人民币符号和 `orderAmount`。金额为空时隐藏整块。
- **商户区**　`12bd` 控制整块，`merchantName` 为空时独立隐藏。页面保存传入的 `prepayId` 用于退出回传。
- **操作按钮与系统返回**　点击 `12bb` 且通过防连点检查时执行 `c(0)`。系统返回同样执行 `c(0)` 并消费按键。没有发起新支付或跳往订单详情的调用。
- **参数异常**　缺少参数包或 `__ddp_pay_result_args__` 类型不符时走 `c(-1)`。`c` 把业务码及预支付标识装入结果，Activity 存在时设置 Android 结果码 −1，随后结束页面。业务码与 Android 结果码需分开读取。方法另有业务码 −2 的取消文案，未见这两个正常退出入口传入 −2。

## 34　商品菜单与视频评论模板

### 34.1　商品属性区更多菜单

`oi1.e.onClick` 在 `g3.i()` 开启时处理 `1a8e`。需要有效上下文及非空配置链接，目标以 `web` 类型打开。更多菜单的入口是 `09d4`，开关开启时还接受 `0bbc`。缺 UI 响应、缺菜单对象或条目列表为空时停止。非空列表逐项转换，任一条目转换失败就终止本次展示。

`more_pop` 使用 `items`、按钮在窗口中的纵坐标 `button_y`、按钮高度 `button_height` 和底栏上缘 `bottom_bar_y` 定位。高度默认 26 dp，仅当 `g3.q()` 开启、入口为 `0bbc` 且实测高度大于零时采用实测值。无 Activity 时不加载。条目数量和按钮名取自当前数据。

### 34.2　商品图集更多菜单与弹层完成动作

`GoodsDetailGalleryActivity.J1 → jj1.s.d/b/c` 校验 Activity 后组装状态位、商品 ID、触发控件的窗口纵坐标与高度。商品 ID 缺失时传空串。加载 `gallery_more_pop` 并绑定动作 2055。属性区和图集使用不同模板，图集菜单项不能从属性区列表推定。

使用 `yj1.d.onComplete` 的弹层在上下文有效时先解析 `action_data`。动作名有效才交给 `zj1.c0.d`，随后把原始结果传给已有完成监听器。缺动作时仍可通知完成监听器。以下为该分发器支持的动作，具体菜单是否配置它们取决于下发内容。

|动作|宿主响应|
|---|---|
|`openUrl`|`zj1.u.e` 通过内部拦截检查且地址非空才交给 RouterService。|
|`highLayer`|`zj1.s.e` 传递下一层名称、地址及数据。启用结果处理时，`k` 从完成对象提取后续动作，缺少动作标识只记录日志。|
|`showAlert`|`zj1.n.e` 要求 FragmentActivity 和两个必需文本字段。常规对话框分支的点击监听直接关闭对话框，另有使用本地“知道了”资源的分支。|
|`showToast`|`zj1.w.e` 在富文本数据可用且能取得 Activity 时采用窗口内提示。普通文本分支另查文本是否为空及宿主类型。|
|`openGroup`、`joinGroup`|均交给 `zj1.t` 处理。不能仅凭动作名断定已经成团。|
|`refresh_goods_detail`、`refreshAndShowSku`|分别受 `g3.s4()`、`g3.X()` 控制。开关关闭时该分发器不创建相应处理器。|

### 34.3　短视频评论图片与关闭

`LegoCommentDialogFragment.c` 给评论模板注册动作。`10001` 将图片节点及起始索引传给 `gj`，第二个参数不是节点时索引取 0。图片列表为空时返回。有效列表打开 `video_container_common.html`，传 `activity_style_=1` 与 `current_index`，浏览器允许拖动、循环翻页并显示序号。

`10004` 调用 `s()`，工厂存在时置就绪标志，将 E 队列中的事件及载荷逐项发回模板，再清空队列。`onDismiss` 在展示标志为真时先清该标志，按当前面板状态恢复视频区域，通知关闭监听器并重置计时。若尚未就绪且工厂仍存在，另投递 `errorDismiss` 清理模板。

**第 11 节视频广告项的边界**　上述图片浏览与关闭属于评论组件。`GoodsVideoFragment` 的默认页面编号为 57493，内容模型提供非空编号时优先采用模型值。此编号不能证明该条目为广告。本轮仍未从画廊及评论回调确认广告插入间隔、跳过解锁时间或滑走计费条件。

## 35　视频广告的列表来源、曝光与跳过判定

### 35.1　从画廊响应追到单条曝光

|核查点|本包原生路径|可以确认的结论|
|---|---|---|
|视频排列|`GalleryFragment$n.i`、`$r.i`、`$z.n` 读取 `Response.Result.getFeeds()`。结果模型另有 `hasMore`、前后加载和刷新许可。|回包提供条目列表。这些加载标志没有给出广告间隔，无法从分页次数换算每隔几条出现广告。|
|疑似插入字段|`MooreBaseFragment.Hj` 读取 `restore_feed_video_data` 中的 `feed_id`、`insert_feed_id` 和 `data`。三个 ID 均非空且当前条目命中这两个 ID 之一时保留恢复记录。否则检查目标是否仍在列表，处理后清除恢复记录。|`GalleryFragment.pb` 按 ID 查找，`H2` 复制原条目的静态位置，用 `list.set` 原位替换并通知列表更新。该路径不增加列表长度，也不按固定序号插广告。|
|广告曝光|`MooreBaseFragment.zj → Zl` 优先取非空 `ugrecAd`，否则取 `ad`。两者都空时退出。|记录曝光 5879551，`is_ugrec_ad` 标明取值来源。两字段都有值时另记 `multiAd` 诊断事件，不能算成两次广告展示。|
|小窗播放|`MooreFloatWindowManager.h0/Z/e0/O` 分别在开始、暂停、恢复、结束事件附带 `ad`。|播放事件与关闭按钮分开记录，单凭 `video_end` 不能判定用户点击跳过。|

### 35.2　跳过条件与容易混淆的时间值

`moore_video_goods_ad.html` 仍只能确认第 12.1 节的画廊返回链。本次沿 `FeedModel.getAd/getUgrecAd` 的调用方追到曝光、头像、直播浮卡与小窗播放事件，未找到这些调用方按播放秒数启用跳过按钮的分支。也未确认滑到下一条是否产生广告关闭事件。不能据此认定广告不可跳过，或认定用户随时可跳过。

|数值|计时对象|
|---|---|
|2500|`vk.c.m` 比较播放回调的两个字段之差，差值大于 2500 时放弃本次直播浮卡触发。没有看到这里解锁跳过键。|
|2000 毫秒|直播标识点击的防重复判断。|
|400、500、600 毫秒|直播标识缩小、封面弹出和点击放大的动画时长。|
|500 毫秒|第 12.1 节画廊返回等待，与上行的封面动画是两条独立路径。|

## 36　短视频中的直播入口和封面浮卡

该组件能在点击事件中带上视频广告字段。它也会检查主播开播状态，不能把每次直播引导都归为付费广告。

### 36.1　头像、直播标识和封面分别去哪

|触点|点击条件与优先级|
|---|---|
|作者头像 `ok.e.o0`|先防连点。仅当开关开启且视频配置明确隐藏作者入口点击时拦截。允许时通知 `video_enter_personal` 接收方并广播 `VideoAnchorAvatarDidTapNotification`。优先打开 `general.landPage`，记录 1777305、`live_type=0`。没有该地址才检查正在直播且 `linkUrl` 非空，命中则记 `live_type=1`，有视频模型时另记 4123289 并带 `ad`，随后打开直播链接。均不命中时调用 `J4()`，所查基类默认实现为空。|
|直播标识 `vk.c.m0`|命中 `x.b(2000L)` 或直播 URL 为空时不跳。通过后直接使用 `liveStatus.linkUrl`，不经过头像的通用落地页优先判断。|
|动画封面 `vk.d$b.a`|封面弹出动画结束后才安装点击监听。点击记录 4123288 与 `ad`，再通知监听器开始放大。放大动画结束后检查保存的链接，非空时缓存可用封面图并携转场动画打开该链接。|

### 36.2　展示、互斥和移除

1. `vk.c.j0` 要求视频模型、补充数据、直播状态和入口视图存在且正在直播。`sourceSubType` 命中 `ol.a.n()` 返回的排除列表时隐藏相关视图并停止。通过后展开 ViewStub，定位 `0380`，开关允许时给 `0381` 设置直播文案，显示入口并记曝光 4123289。
2. 入口显示后才校验 `showCover` 与 `linkUrl`。缺任意一项就不初始化封面浮卡。因此可以看到直播标识却没有弹出封面。两者齐全时加载封面并注册播放回调。
3. `vk.c.m` 除第 35.2 节时间检查外，还遍历 `fortunePrompts.legos`，发现 `prompt.type=6000021` 即退出。当前组件已经触发、播放状态 `S0()` 不通过、缺少容器、封面未准备好、浮卡已挂载或锚点宽高无效时也不展示。
4. 通过后先置单次触发标志，取标识底边中心为锚点。原标识缩至零，再弹出封面，缩放依次为 0、1.1、0.95、1。结束后绑定点击，延迟 200 毫秒启动呼吸动画。此标志限制一次组件使用周期内的重复触发，无法换算成跨视频投放频次。
5. `vk.d.h` 在封面、图片或父容器缺失时终止。有效时停呼吸动画、移走小卡并启动放大。`vk.c.k0` 注销回调、清空直播状态与封面缓存、重置触发标志、移除监听并隐藏入口。该清理路径未发现独立跳过按钮。

## 37　动态编辑插件与相册模板回传

### 37.1　多图、视频和裁剪分流

`CaptureCameraAlbumV2Fragment.Ij` 默认目标为 `video_edit_publish.html`。只有以下条件同时成立才改为 `video_edit_pic_publish_dex.html` 并写入 `shoot_type=33`。

- `abVideoKitAllPicsGoPicFragment()` 开启，传入类型不为 12。
- 图片路径超过一条且数量等于全部素材数，页面字段 `f22068p0=1`。
- 无参 `g()` 能取得上下文并找到插件的 `PicEditFragment`。缺上下文或找不到类时返回假。

两种路由都传 `_pdd_fs=1` 和 `from_gallery_container=1`。发起路由后即调用模板结果回调，不能把该回调解释为编辑完成或发布成功。

|操作|原生结果与模板收到的数据|
|---|---|
|裁剪视频|`lj` 打开 `pdd_edit_crop_video_fragment.html`，回调 `qj` 没有按结果码分流。Intent 为空时向已有回调传空对象。有 Intent 时返回 `path`、`video_cover`、`isVideo=1`、起止时间和业务码 0，时间缺省为 −1。|
|裁剪封面|有参 `g(String)` 把原图路径放入 `cover_pic_path`，标题为空，打开 `pdd_live_publish_cover_crop.html`，请求码 4436。返回码非 −1 或无 Intent 时回传业务码 −1。成功且原动作数据存在时，`select_result` 写入 `edit_path`，另带原 `path`、`isVideo=0` 及业务码 0。|
|模板检查编辑插件|`JSVideoEditUtils.getComponentLoadStatus` 缺请求数据、组件类型或 `loadStatusCallback` 时返回 60000。有效请求先应答 0。`edit_plugin` 随后检查编辑组件，`$c.classLoadFinish` 通过第二次回调传 `is_loaded`，失败时附错误码。仅凭首次应答不能启用依赖插件的操作。|
|取消图片转视频|`cancelPics2Video` 更新任务标识，移除待执行的 UI 任务，置取消标志并调用 `cancelAnimation`，随后回调 0。此方法没有结束编辑页。|
|编辑宿主页返回|`VideoEditAndPublishFragment.onBackPressed` 在 `N` 为真、Activity 缺失或导航栏高度超过配置阈值时交给父类，否则直接消费返回键。未从这里确认插件内部有保存草稿提示。|

### 37.2　短视频嵌入评价图的购买按钮

`i82.k.j` 仅在回调对象存在且 `a()` 返回真时进入 `l`。该入口与第 34.3 节评论图片预览不同。

1. 短视频唯一 ID 非空且页面标志 `L` 为真时，广播 `onShortVideoInsertCommentImageBuyButtonClick` 并携 `short_video_uniq_id`，随后调用页面处理器 `J()` 并返回，不再走本地 SKU 分支。
2. 其他情况要求 SKU 服务和 Activity 可用。开关未开、缺当前评价或规格敏感时调用普通 `popSkuAutoMatch`。返回真则由 SKU 服务接管，否则调用 `J()`。
3. 可使用评价规格时取 `sku_id`，再用 `x0.A` 校验，失败则清空 SKU ID。将 ID 和校验结果一并交给自动匹配方法，未接管时同样回到 `J()`。
4. `NewCommentBrowseFragment.a(boolean)` 在视频 ID 有效时广播 `onShortVideoInsertCommentImageOpenStatusChange`，附 `is_open`。`CommentListFragment.Gj` 取第一个 ID 为 0 的特殊标签，将数量文案作为 `count_text` 广播给 `onShortVideoInsertCommentCountUpdate`。打开状态、数量刷新和购买点击是三个独立事件，均不能证明订单已提交。

## 38　广告间隔与跳过按钮的进一步核查

### 38.1　列表解析、滑动计数与替换条目

沿第 35 节的 `GalleryFragment.tm` 继续追踪，能区分以下三种行为。

|原生位置|实际处理|对广告频率的含义|
|---|---|---|
|`GalleryUtil.i → d`|从索引 0 顺序遍历响应中的 `feeds`，逐条解析业务类型。解析结果非空才追加到列表，单条异常记日志后继续。|该循环没有每隔 N 条插一条广告的计算。解析失败的条目会缺席，因此回包索引与显示索引可能不同。|
|`GalleryFragment.Ee → m/vm`|页面切换回调增加 `g1/h1/j1` 三个计数。追踪字段读写可见它们进入 `slideCount` 和 `slideCountNew` 统计，部分上报后正值归为 1，否则归为 0。|在这些字段的直接使用处未发现按滑动次数取模、请求下一条广告或解锁跳过的判断。|
|`yk.e.U0 → zk.b1 → GalleryFragment.M7`|模板可发动作 10052，传目标 feed ID 和新条目数据。当前项和新项均为视频模型，且当前 ID 与目标一致时才替换。|该动作针对指定条目。过渡期间出现两条视频，最终移除旧项，不能按新增一条广告统计。|

**10052 的过渡过程**　新项继承原静态位置。宿主暂时禁用分页器，用当前项和新项构成过渡列表，同时把新项放到原列表的下一位。约 400 毫秒后，`GalleryFragment$q.run` 在目标仍有效时切至下一位，复制列表并删除旧项，安排约 70 毫秒后的更新。第一段任务末尾已重新启用分页器。第二段更新完整列表并回到原索引。两段延迟均服务于页面替换，不能相加作为广告观看时长。

### 38.2　模板能怎样依据播放进度改变按钮

`yk.e.U0` 注册了播放位置动作。当前能确认原生侧何时通知模板，具体哪一个模板将该通知绑定到“跳过”仍取决于下发内容。

1. **注册 10036**　`zk.e0.a` 收三个参数，依次为回调 ID、位置阈值和模板函数。ID 为空、函数缺失或取不到视频组件时不注册。`yk.e.C0 → pn.b.b` 按当前模板运行实例和 ID 保存回调。
2. **到达位置**　`yk.e.m` 遍历播放位置回调。仅当实例匹配、回调对象存在且 `阈值 < q12.m.f91228j` 时进入调用。恰好相等的那次更新不会触发。达到条件后通过 `E0` 传空对象，再移除本次回调。页面重新注册后可再次触发。
3. **撤销 10037**　`zk.a1.a → yk.e.Y0` 用非空 ID 删除当前实例的回调。这个方法不触发翻页或关闭。
4. **实际跳转**　模板须另行调用第 39 节的翻页或退出动作。这里没有发现写死的阈值、倒计时按钮文案或播放位置回调自动触发翻页的连接。`10018` 控制进度条显示，不能据此判定跳过键已可用。

### 38.3　滑不动时的两套控制

`GalleryUtil.z` 先校验消息归属。`live_tab_tab_id` 和 `gallery_id` 只要传了非 −1 的值就须匹配。非空 `high_layer_id` 必须一致。缺高层 ID 时记录异常，调试版还会提示，在前两项通过后仍允许执行。下表两类消息都使用该检查。

|事件|锁定条件|恢复条件|
|---|---|---|
|`AvGallerySetScrollEnable`|`Bl` 仅把 `enable=1` 视为启用。`j5` 要求 `caller` 非空、`unique_id` 非空且匹配当前项。另传 `room_id` 时 `lg` 还会单独按直播间匹配。禁用时将调用方加入集合 `R2` 并禁用分页器。|启用时移除该调用方，集合仍有其他调用方则保持禁用。`f18704c` 为真时拒绝该路径的启用请求。`Dm` 会清空集合并直接启用分页器，页面切换回调 `Ee` 和 `AVGalleryHighLayerBridge.onDestroy` 均可调用它。|
|`pdd_gallery_high_layer_move_msg`|`Ul` 要求分页器和下拉刷新组件存在。`gallery_can_move` 默认真。消息时间为空或严格晚于上次值时才把本次设置应用到控件。|`Zd` 直接设置分页器启用状态，启用也受 `f18704c` 限制。下拉刷新还要求当前索引为 0、`O0` 为真且允许移动。该路径未检查 `R2` 是否为空。|

例如 A 和 B 都通过第一种消息禁用滑动，只有 A 释放时 B 仍在集合里。若高层桥接销毁并调用 `Dm`，两项会一起被清除。这个例子只说明分页器状态，无法推断广告是否看完或已计费。

## 39　视频远程模板的按钮、跳转与退出

### 39.1　模板从哪里加载

`LegoFeedFragment.ck` 优先读取 `getLegoUrlM2()`，为空时取 `getLegoUrl()`，仍为空时取类内默认值。满足两个配置条件才追加 `rp=0`。`Vj` 注入 `PDDLiveLegoFeedBridge`。`yj` 通过 `PDDLegoFeedVisibleChange` 传递可见性、切换类型和方向，`tj` 另发 `onScrollStateChanged`。这些事件可以让模板响应翻页，但不提供具体按钮的文字和坐标。

### 39.2　下一条、上一条与页面内更新

|入口|判断与效果|
|---|---|
|`PDDLiveLegoFeedBridge.slideToNext`|请求为空或 `smooth` 缺省时默认平滑，明确传入非 1 时关闭平滑。`hk` 在画廊存在时以来源 `LegoFeed` 请求当前位置加一。桥接方法未向调用方回传是否翻页成功。|
|视频模板动作 10012|`zk.q.a` 校验两个参数，首个布尔值控制平滑效果，第二个字符串标识来源。请求目标为当前组件位置加一。|
|`slideVideo` 消息|`Um` 要求消息归属通过且分页器存在。`direct=1` 请求下一条并平滑切换，其他值含缺省请求上一条且不平滑。来源 `slide_by` 缺失时记为 `messageUnknown`。实验开启、`with_delete=true` 且当前页为直播播放页时，切换前还调用 `sm(true)`。|
|`updateFeedModel`|缺 `feed` 对象时返回。`ik` 只更新现有 Lego 模型的根 JSON，没有直接翻页，也没有执行第 38.1 节的双条目过渡。|

前三个入口汇入 `GalleryBaseFragment.xg`，记录来源、起点、目标和动画参数。同步分支直接调用分页器 `R`，异步分支先移除旧任务再投递新任务。这里记录的是请求目标，首尾越界时是否实际移动仍由分页器决定。

### 39.3　普通短视频内嵌模板的操作编号

下列动作由 `yk.e.U0` 注册，与第 39.1 节整页模板的桥接方法分开。只有模板绑定了对应动作才会执行。

|动作|点击后原生处理|
|---|---|
|10013 底部评论区|将首个布尔参数传给评论组件 `pk.o.p`。组件缺失时只记录异常。|
|10014 添加评论|将首个对象和第二个布尔参数交给 `pk.o.s`，解析异常时记录错误。不能凭动作调用认定评论发布成功。|
|10015 评论输入弹窗|校验两个字符串参数，找到评论组件才调 `pk.o.a`。未取到组件时不展示。|
|10017 携播放器跳转|`zk.a` 使用模板传入目标，部分分支追加编码后的 `moore_background_color`，经 `ol.o.a` 携指定转场动画发起导航。|
|10018 进度条|将首个参数转为整数，经 `yk.e.n` 交给已有进度条组件，不改变当前条目。|
|10022 半屏商品详情|`zk.l` 要求两个参数且目标链接非空。追加 `card_anim=1`，带入 `feed_id` 和可用的 `page_from`。开关开启时另传 `gold_coin_banner` 与 `payload`。由当前视频组件 `p1` 发起带动画的商品页导航。|

### 39.4　浮层展示、返回、举报删除与短剧选集

|事件|触发条件与操作结果|
|---|---|
|`PDDShowDynamicGalleryLegoHighLayer`|通过 `GalleryUtil.z` 后进入 `GalleryFragment.d`。缺载荷或 URL 时不展示。视频推荐标签页取父 Fragment，其他画廊使用自身。组装 `high_layer_id`、下发数据和原生上下文，以渲染 ID 10 加载层。当前方法没有指定自动关闭时间。|
|`legoWealthGodShowH5GuideNotification`|仅在处理器与引导数据存在、列表超过一条且消息归属匹配时调用引导展示。`WealthGoldInitialNotification` 与 `WealthGoldShareDrawNotification` 在接收处仅保存载荷。|
|`videoListUpdateBackCache`|通过归属检查后撤销第 12.1 节返回处理器上的待执行任务。该事件自身不调用退出，解释了发出返回通知后仍可能停留当前页的情况。|
|`videoListNeedGoBack`|通过归属检查后撤销待执行任务并立即调 `Em`，进入画廊退出流程。|
|`PDDMooreVideoFinishGallery`|单独比较 `high_layer_id`，匹配且 Activity 存在时直接结束宿主。该分支没有仅关闭单个弹窗的调用。|
|`hot_list_switch_page`|消息归属通过且 `hot_list_url` 非空时继续。宿主存在且状态检查允许时先结束旧页并通知页面管理器，再用目标 URL 导航，有来源时附 `page_from`。|
|普通删除与举报删除|`refreshAvGalleryOnFeedDelete` 直接按 `feed_id` 调 `q(id,false)`。`refreshAvGalleryOnFeedDeleteByReport` 要求 `gallery_id` 匹配，处理提示后延迟 500 毫秒调 `q(id,true)`。这段等待属于举报反馈。|
|短剧预选下一集|`PDDPrepareSelectShortDramaVideo` 要求高层 ID、当前短剧 `topic_id` 匹配并已有选集数据。有效 `prepare_index` 对应视频模型时，覆盖当前项的下一位，当前已在末尾则追加，随后刷新适配器。该方法未直接切集。|
|短剧解锁任务完成|`unlock_episodes_mission_finished` 经 `Vm` 校验画廊和列表状态，允许继续时撤销冲突请求，按目标位置前一项的索引参数重新加载，起点最低为 0。这是剧集数据刷新事件，不能当作广告跳过解锁通知。|

**仍未确认的范围**　以上依据本包原生方法与消息接收端。未取得本次投放的远程模板脚本和实际视频序列，无法确定具体广告每隔几条出现、首次跳过秒数、跳过按钮是否倒计时后才显示，以及跳过与滑走是否共用广告关闭统计。
