import React, { useId, useState } from 'react';
import Lucide from './Lucide.jsx';
import { CHATS } from './data.js';
import {serviceMessages,messageRole,serviceUnread} from './chatState.js';
import './chat-hub.css';

const CHAT_ICONS = {
  'i-service': 'headset',
  'i-package': 'package',
  'i-gift': 'gift',
  'i-group': 'users',
};

// 只读已有会话；不创建欢迎消息、时间戳或「未读」状态。
function latestMessage(messages) {
  if (!Array.isArray(messages)) return null;
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    if (typeof messages[i]?.t === 'string' && messages[i].t.trim()) return messages[i];
  }
  return null;
}

function newestOrder(orders) {
  if (!Array.isArray(orders)) return null;
  return orders.filter((order) => order && order.id != null).reduce((latest, order) => {
    if (!latest) return order;
    const timestamp = (value) => {
      if (!value) return 0;
      const time = new Date(String(value).replace(' ', 'T')).getTime();
      return Number.isFinite(time) ? time : 0;
    };
    return timestamp(order.created) > timestamp(latest.created) ? order : latest;
  }, null);
}

function MessageRow({ icon, tone = 'accent', title, badge, summary, action, onClick, demo = false }) {
  return (
    <button type="button" className="ch-row" onClick={onClick}>
      <span className={`ch-avatar ch-avatar--${tone}`} aria-hidden="true">
        <Lucide name={icon} size={27} strokeWidth={1.7} />
      </span>
      <span className="ch-row-copy">
        <span className="ch-row-title">
          <span className="ch-row-name">{title}</span>
          {badge ? <span className={`ch-badge${demo ? ' ch-badge--demo' : ''}`}>{badge}</span> : null}
        </span>
        <span className="ch-row-summary">{summary}</span>
      </span>
      {action ? <span className="ch-row-action">{action}</span> : <Lucide name="chevron-right" className="ch-chevron" size={17} />}
    </button>
  );
}

// 复用现有 .good 商品样式，但使用原生 button 保留键盘操作。
function ChatGood({ good, ctx }) {
  const price = good.pr == null ? '' : String(good.pr);
  const [integer, fraction] = price.split('.');
  const tags = Array.isArray(good.tags) ? good.tags.filter((tag) => typeof tag === 'string' && tag).slice(0, 2) : [];
  const hasStock = good.stock != null && Number.isFinite(Number(good.stock));
  return (
    <button type="button" className="good ch-good" onClick={() => ctx.openAd(good, 'chat')} aria-label={`查看商品：${good.nm}`}>
      <img src={good.img} alt="" loading="lazy" />
      <span className="body">
        <span className="name">{good.nm}</span>
        <span className="tags">{tags.map((tag, index) => <span key={`${tag}-${index}`}>{tag}</span>)}</span>
        <span className="price">
          {price ? <><small>¥</small>{integer}{fraction ? <span className="f">.{fraction}</span> : null}</> : <span className="ch-price-pending">查看价格</span>}
          {good.old != null && good.old !== '' ? <s>¥{good.old}</s> : null}
        </span>
        <span className="sold">
          <span>{good.sold || '查看商品详情'}</span>
          {hasStock ? <span className="ptag">{Number(good.stock) > 0 ? '有货' : '暂时缺货'}</span> : null}
        </span>
      </span>
    </button>
  );
}

/**
 * 聊天中心：由 App 的第四底部 tab 容器负责显示/隐藏与底栏留白。
 * ctx 复用 App 上下文；goods 为 App 已转换的展示商品数组（nm/pr/img 等）。
 * 本组件不接管底栏或直播，不修改持久化消息、订单或未读数。
 */
export default function ChatHub({ ctx, goods = [] }) {
  const [expanded, setExpanded] = useState(false);
  const archiveId = useId();
  // 未登录时不展示可能残留的上一账号记录。
  const order = newestOrder(ctx.user ? ctx.orders : []);
  const serviceMessage=latestMessage(ctx.user?serviceMessages(ctx.userState).filter(m=>['buyer','merchant'].includes(messageRole(m))):[]);
  const unreadCount=ctx.user?serviceUnread(ctx.userState).length:0;
  const coupon = (ctx.merchantState?.coupons || []).find((item) => item.on && item.nm);
  const recommendations = Array.isArray(goods) ? goods.filter((good) => good && good.nm) : [];

  const openService = () => ctx.requireLogin(() => ctx.openSubView('service'));
  const openOrders = () => ctx.requireLogin(() => {
    if (order) {
      ctx.openSubView('orderdetail', order.id);
    } else {
      // 避免从「我的」页带入旧的筛选条件。
      ctx.setSub?.({ ...ctx.subState, orderFilter: '全部' });
      ctx.openSubView('orders');
    }
  });
  const serviceSummary = !ctx.user
    ? '登录后联系专属客服，查看会话记录'
    : serviceMessage
      ? `${messageRole(serviceMessage)==='buyer' ? '我：' : '商家：'}${serviceMessage.t}`
      : '订单、优惠与售后问题，都可以在这里咨询';
  const logisticsSummary = order
    ? `订单 ${order.id} · ${order.status || '查看订单详情'}${order.items?.[0]?.name ? ` · ${order.items[0].name}` : ''}`
    : ctx.user ? '暂无订单，进入我的订单查看' : '登录后查看订单与配送进度';

  return (
    <section className="chat-hub" aria-label="聊天中心">
      <header className="ch-header">
        <h1>聊天</h1>
        <button type="button" className="ch-contacts" aria-label="联系人与专属客服" onClick={openService}>
          <Lucide name="contact-round" size={25} strokeWidth={1.6} />
          <span>客服</span>
        </button>
      </header>

      <section className="ch-promotion" aria-label="限时秒杀专区">
        <span className="ch-avatar ch-avatar--sale" aria-hidden="true"><Lucide name="zap" size={26} strokeWidth={1.8} /></span>
        <div className="ch-promotion-copy">
          <h2>限时秒杀 <span>好价直达</span></h2>
          <p>精选好物 · 以专区活动为准</p>
        </div>
        <button type="button" className="ch-promotion-action" onClick={() => ctx.openSubView('channel', '限时秒杀')}>去秒杀</button>
      </section>

      <div className="ch-divider" aria-hidden="true" />
      <section className="ch-inbox" aria-label="官方通知与服务">
        <MessageRow
          icon="ticket-percent"
          title="优惠活动通知"
          badge="官方"
          summary={coupon ? `${coupon.nm}${coupon.cond ? ` · ${coupon.cond}` : ''}` : '领券中心已开放，查看可领取的优惠券'}
          onClick={() => ctx.requireLogin(()=>ctx.openSubView('couponcenter'))}
        />
        <MessageRow
          icon="truck"
          tone="sage"
          title="物流助手"
          badge="官方"
          summary={logisticsSummary}
          onClick={openOrders}
        />
        <MessageRow
          icon="headset"
          tone="service"
          title="专属客服"
          badge={unreadCount?unreadCount+' 条未读':"服务"}
          summary={serviceSummary}
          action="咨询"
          onClick={openService}
        />
      </section>

      <section className="ch-archive" aria-label="早前会话">
        <button type="button" className="ch-archive-toggle" aria-expanded={expanded} aria-controls={archiveId} onClick={() => setExpanded((value) => !value)}>
          <Lucide name="bell" size={19} strokeWidth={1.6} />
          <span>{expanded ? '早前消息' : '已折叠早前消息'}</span>
          <span className="ch-archive-action">{expanded ? '收起' : '展开'}<Lucide name="chevron-down" size={17} className={expanded ? 'ch-chevron-up' : ''} /></span>
        </button>
        <div id={archiveId} className="ch-archive-panel" hidden={!expanded}>
          <p className="ch-demo-note">以下为演示会话，非实际通知或未读消息。</p>
          {CHATS.map((chat, index) => (
            <MessageRow
              key={`${chat.n}-${index}`}
              icon={CHAT_ICONS[chat.av] || 'messages-square'}
              tone="archive"
              title={chat.n}
              badge="演示"
              demo
              summary={`示例：${chat.p}`}
              onClick={() => ctx.requireLogin(() => ctx.openSubView('chat', index))}
            />
          ))}
        </div>
      </section>

      <div className="ch-divider" aria-hidden="true" />
      <section className="ch-recommendations" aria-labelledby={`${archiveId}-goods`}>
        <h2 className="ch-recommendation-title" id={`${archiveId}-goods`}>为你推荐</h2>
        {recommendations.length ? (
          <div className="feed ch-feed">
            {recommendations.map((good, index) => <ChatGood key={good.id ?? `${good.nm}-${index}`} good={good} ctx={ctx} />)}
          </div>
        ) : <p className="ch-goods-empty">暂无推荐商品，稍后再来看看。</p>}
      </section>
    </section>
  );
}
