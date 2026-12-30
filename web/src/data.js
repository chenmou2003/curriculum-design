// 展示层数据：与原 heji-fun.html 一致。商品交易数据来自后端 catalog。

export const COMMENTS = [
  [
    { u: '吃货小张', t: '看着也太香了吧，已下单同款！', n: '128' },
    { u: '厨房小白', t: '空气炸锅真的能做出这种效果吗？', n: '96' },
    { u: '禾集好物', t: '感谢支持，评论区抽 3 位送同款哦～', n: '64' },
    { u: '阿珍', t: '昨晚买的，今天就想做宵夜', n: '31' },
  ],
  [
    { u: '田园小妹', t: '草莓真的现摘的吗，看着好新鲜', n: '203' },
    { u: '一颗柠檬', t: '已经回购第三次了，甜！', n: '87' },
    { u: '田间小妹', t: '今天现摘现发，坏果包赔放心拍～', n: '55' },
  ],
  [
    { u: '装修达人', t: '这个花色好好看，链接在哪里呀', n: '77' },
    { u: '小棉袄', t: '亲肤透气，裸睡真的舒服', n: '42' },
    { u: '家居阿宅', t: '四件套正在做活动，79 封顶', n: '19' },
  ],
];

export const LIVES = [
  { img: 'images/9.jpg', t: '禾集美食专场 · 9.9 秒杀', host: '主播 小花', view: '3.2万' },
  { img: 'images/14.jpg', t: '空气炸锅工厂直供，砍到底！', host: '主播 阿强', view: '1.8万' },
  { img: 'images/11.jpg', t: '产地直播：现摘脐橙甜不甜？', host: '主播 丽丽', view: '9821' },
  { img: 'images/16.jpg', t: '家纺清仓 · 四件套 79 封顶', host: '主播 微微', view: '2.1万' },
];

export const CHATS = [
  { av: 'i-service', bg: '#ffecec', n: '禾集专属客服', p: '您好，有什么可以帮您？', t: '12:32', un: '1' },
  { av: 'i-package', bg: '#eaf3ff', n: '物流助手', p: '您的订单已发货，点击查看进度', t: '昨天', un: '' },
  { av: 'i-gift', bg: '#fff2e0', n: '禾集活动通知', p: '省钱月卡限时开通，送 88 元券包', t: '周一', un: '2' },
  { av: 'i-group', bg: '#eaffe9', n: '拼团小助手', p: '您参与的拼团还差 1 人成团', t: '周日', un: '' },
];

export const PAY_METHODS = [
  ['微信支付', '微信安全支付 · 推荐', 'i-wechat', '#09bb07'],
  ['支付宝', '支付宝快捷支付', 'i-alipay', '#1677ff'],
  ['禾集余额', '可用余额 ¥1,280.50', 'i-balance', '#ff6a00'],
  ['银行卡', '招商银行储蓄卡 **** 8823', 'i-bankcard', '#3f5487'],
];

export const SUB_TITLES = {
  recharge: '话费充值', sign: '签到领现金', invite: '邀友得红包', orders: '我的订单',
  orderdetail: '订单详情', favorites: '商品收藏', history: '历史浏览', coupons: '我的优惠券',
  aftersale: '退款/售后', shops: '店铺关注', settings: '设置', service: '专属客服', train: '火车票',
  livelist: '全部直播', chat: '消息会话', showcase: '商品橱窗', share: '分享好物', search: '搜索',
  vege: '禾集买菜', checkout: '收银台', paypwd: '输入支付密码', payloading: '支付处理中',
  paysuccess: '支付结果', loan: '禾集借钱', loanaudit: '审核中', loansuccess: '借款结果',
  repayplan: '还款计划', productdetail: '商品详情', account: '账号信息', privacy: '隐私设置',
  about: '关于禾集', address: '收货地址', addressEdit: '编辑地址', cart: '购物车',
  logistics: '物流详情', writeReview: '发表评价', myReviews: '我的评价', groupbuy: '我的拼单',
  couponcenter: '领券中心', shareResult: '分享成功', settleSuccess: '提前结清', trainBook: '车票预订',
  host: '个人主页', changepwd: '修改密码',
  monthcard: '省钱月卡', bargain: '砍价免费拿', doc: '条款说明',
  trainOrders: '车票订单', aftersaleApply: '申请售后',
};

// 全站统一分享链接：所有「分享/复制链接」入口均使用此地址
export const SHARE_LINK = 'https://bilibili.com/video/BV1GJ411x7h7/?spm_id_from=333.337.search-card.all.click';
