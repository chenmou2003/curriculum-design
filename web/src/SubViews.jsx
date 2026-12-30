import React, { useState, useEffect,useRef } from 'react';
import {findExplicitOrder,serviceMessages,messageRole,serviceUnread,markServiceRead,appendServiceMessage,addCouponToState,newChatId} from './chatState.js';
import {aftersaleLineAmount,addAftersale,orderStatusTrack,newOrderRequestId} from './orderFlow.js';
import {validatePasswordChange,exactProduct} from './authFlow.js';
import {categoryGoods,categoryModeTitle,validAddress} from './profileFlow.js';
import Icon from './Icon.jsx';
import { PAY_METHODS, LIVES, CHATS, COMMENTS, SHARE_LINK } from './data.js';
import { api,token } from './api.js';
import { SignRewards } from './SignIn.jsx';
import { localDate, cash, walletTotal } from './sign-in.js';
import { SEED_COUNT, SUBJECTS, ACTIONS, BACKGROUNDS } from './topicSeeds.js';
import { GoodCard } from './GoodCard.jsx';

const yuan = (n) => (Number(n) / 100).toFixed(2);
// 商品卡已拆至独立文件 GoodCard.jsx（首屏懒加载拆分），本文件不再定义。
const today = localDate;

function Hero({ title, sub, icon, green }) {
  return (
    <div className="sub-hero" style={green ? { background: 'linear-gradient(135deg,#4ade80,#16a34a)' } : undefined}>
      <h3>{icon ? <Icon name={icon} /> : null} {title}</h3>
      <p>{sub}</p>
    </div>
  );
}

function Card({ title, extra, children }) {
  return (
    <div className="sub-card">
      <h4>{title}{extra ? <small>{extra}</small> : null}</h4>
      {children}
    </div>
  );
}

function MainBtn({ children, onClick,disabled=false }) {
  return <div style={{ padding: '0 10px' }}><button className="btn-main" onClick={onClick} disabled={disabled}>{children}</button></div>;
}

// 星级评分：矢量星图标
function Stars({ count = 5, size = 12 }) {
  return (
    <span className="star-row" style={{ '--star-size': size + 'px' }}>
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className={i < count ? 'on' : 'off'}><Icon name="i-star" /></span>
      ))}
    </span>
  );
}

function Empty({ text, action, onAction }) {
  return (
    <div style={{ textAlign: 'center', color: '#aaa', padding: '50px 0', fontSize: 13 }}>
      {text}
      {action ? <div style={{ marginTop: 14 }}><button className="btn-ghost" onClick={onAction}>{action}</button></div> : null}
    </div>
  );
}

// ---------------------------------------------------------------- 收银台 / 支付
function Checkout({ ctx }) {
  const s = ctx.subState;
  const a = Number(s.payAmt).toFixed(2);
  const opening=useRef(false);
  return (
    <>
      <div className="sub-hero" style={{ background: 'linear-gradient(135deg,#fff,#fafafa)', color: '#333', paddingBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}><span className="dot-accent" /> 禾集演示收银台 · 不扣款</div>
      </div>
      <div className="pay-amt"><span className="cur">¥</span><span className="num">{a}</span><div className="sub">{s.payTitle}</div></div>
      <Card title="模拟支付方式">
        {PAY_METHODS.map((m) => (
          <div key={m[0]} className={'pay-way ' + (m[0] === s.payMethod ? 'sel' : '')} onClick={() => ctx.setSub({ ...s, payMethod: m[0] })}>
            <span className="pi" style={{ background: m[3] }}><Icon name={m[2]} /></span>
            <span className="pn">{m[0]}<small>演示选项 · 不连接实际账户</small></span>
            <span className="tick" />
          </div>
        ))}
      </Card>
      <Card title="订单信息">
        <div className="payee"><span>订单编号</span><b>提交后由系统生成</b></div>
        <div className="payee"><span>商品说明</span><b>{s.payTitle}</b></div>
        <div className="pay-total" style={{ borderTop: '1px solid #f5f5f5', marginTop: 6, paddingTop: 12 }}><span>演示金额</span><b>¥{a}</b></div>
      </Card>
      <MainBtn onClick={()=>{if(opening.current)return;opening.current=true;ctx.openSubView('paypwd');}}>确认演示结算 ¥{a}</MainBtn>
      <div style={{ textAlign: 'center', fontSize: 10, color: '#aaa', marginTop: 10 }}>本页面为演示收银台，不会产生真实扣款</div>
    </>
  );
}

function PayPwd({ ctx }) {
  const [buf, setBuf] = useState('');
  const [busy,setBusy]=useState(false);
  useEffect(()=>{if(buf.length!==6||busy)return;let active=true;const t=setTimeout(async()=>{setBusy(true);const ok=await ctx.confirmPayment();if(active&&!ok){setBuf('');setBusy(false);}},220);return()=>{active=false;clearTimeout(t)};},[buf]);
  const key = (n) => {
    if (buf.length >= 6 || busy) return;
    const next = buf + n;
    setBuf(next);

  };
  return (
    <>
      <div style={{ textAlign: 'center', padding: '22px 0 4px' }}>
        <div style={{ fontSize: 14, color: '#666' }}>请输入6位演示数字（非真实支付密码）</div>
        <div style={{ fontSize: 26, fontWeight: 900, marginTop: 6 }}>¥ {Number(ctx.subState.payAmt).toFixed(2)}</div>
      </div>
      <div className="pwd-dots">{[0, 1, 2, 3, 4, 5].map((i) => <i key={i} className={i < buf.length ? 'f' : ''}>''</i>)}</div>
      <div className="pwd-tip">{busy?'正在提交，请勿重复操作':'仅用测试数字，不要输入真实支付密码'}</div>
      <div className="keypad">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <button key={n} disabled={busy||buf.length>=6} onClick={() => key(n)}>{n}</button>)}
        <button className="kfunction" disabled={busy} onClick={() => setBuf('')}>清空</button>
        <button disabled={busy||buf.length>=6} onClick={() => key('0')}>0</button>
        <button className="kfunction" disabled={busy} onClick={() => setBuf(buf.slice(0, -1))}>删除</button>
      </div>
      <div style={{ textAlign: 'center', fontSize: 10, color: '#bbb', marginTop: 16 }}>{ctx.subState.payMethod} 仅为演示选项，未连接支付服务</div>
    </>
  );
}

function PaySuccess({ ctx }) {
  const s=ctx.subState.payResult;
  if(!s)return <Hero title="结算结果" sub="暂无已确认结果，请返回核对订单"/>;
  return <>
    <div className="success-wrap">
      <div className="success-ic"><Icon name="i-check" /></div>
      <h3>{s.orderId?'演示订单已提交':'演示结算流程完成'}</h3>
      <div className="bigamount">¥ {Number(s.amount).toFixed(2)}</div>
      <div className="payee" style={{textAlign:'left',maxWidth:280,margin:'0 auto'}}><span>模拟支付方式</span><b>{s.method}</b></div>
      {s.orderId&&<div className="payee" style={{textAlign:'left',maxWidth:280,margin:'0 auto'}}><span>实际订单编号</span><b>{s.orderId}</b></div>}
      <p style={{fontSize:12,color:'#888',textAlign:'center'}}>未发生真实扣款或充值</p>
    </div>
    <div style={{padding:'12px 10px'}}>
      {s.orderId&&<button className="btn-main" onClick={()=>{ctx.goTab('me');ctx.openSubView('orders');}}>查看我的订单</button>}
      <button className="btn-ghost" style={{width:'100%',marginTop:8}} onClick={ctx.closeSub}>完成</button>
    </div>
  </>;
}

// ---------------------------------------------------------------- 购物车（真实后端）
function Cart({ ctx }) {
  const cart = ctx.personal?.cart || {};
  const items = ctx.catalogGoods.filter((g) => cart[String(g.id)] > 0);
  const total = items.reduce((sum, g) => sum + g.price * cart[String(g.id)], 0);
  const count = items.reduce((sum, g) => sum + cart[String(g.id)], 0);
  return (
    <>
      <Hero title="购物车" icon="i-cart" sub={`共 ${count} 件商品 · 满 99 元包邮`} />
      {items.length ? items.map((g) => (
        <div className="cart-item" key={g.id}>
          <img src={ctx.imgOf(g.image)} alt="" />
          <div className="ci">
            <b>{g.name}</b>
            <div className="cp"><small>¥</small>{yuan(g.price)}</div>
            <div className="qty">
              <button onClick={() => ctx.changeCart(g.id, -1)}>−</button>
              <span>{cart[String(g.id)]}</span>
              <button onClick={() => ctx.changeCart(g.id, 1)}>+</button>
            </div>
          </div>
          <button className="cart-del" onClick={() => ctx.changeCart(g.id, 0)}>删除</button>
        </div>
      )) : <Empty text="购物车还是空的～" action="去首页挑好货" onAction={() => { ctx.closeSub(); ctx.goTab('home'); }} />}
      {items.length ? (
        <div className="cart-bar">
          <span>合计</span><b>¥{yuan(total)}</b>
          <button className="btn-main" onClick={() => ctx.checkoutCart(items, total)}>去结算 ({count})</button>
        </div>
      ) : null}
    </>
  );
}

// ---------------------------------------------------------------- 订单（真实后端）
function OrderTrack({order}) {
  const track=orderStatusTrack(order);
  return <Card title="订单状态" extra={order.status}>
    {track.steps.map((st,i)=><div className={'logi-step '+(i===0?'on':'')} key={i}><div className="dot"/><div className="lt"><b>{st.title}</b><br/>{st.description}<small>{st.at||'时间未记录'}</small></div></div>)}
    {track.pending&&<div className="logi-pending"><Icon name="i-clock"/> {track.pending}</div>}
  </Card>;
}

function Orders({ ctx }) {
  const statuses = ['全部', '待发货', '配送中', '已完成', '已取消'];
  const list = ctx.subState.orderFilter === '全部'
    ? ctx.orders
    : ctx.orders.filter((o) => o.status === ctx.subState.orderFilter);
  return (
    <>
      <div className="sub-tabs">{statuses.map((s) => (
        <span key={s} className={s === ctx.subState.orderFilter ? 'on' : ''} onClick={() => ctx.setSub({ ...ctx.subState, orderFilter: s })}>{s}</span>
      ))}</div>
      {list.length ? list.map((o) => {
        const item = o.items?.[0];
        const btn = o.status === '待发货' ? '催发货' : o.status === '配送中' ? '查物流' : o.status === '已完成' ? '去评价' : '查看';
        return (
          <div className="order-card" key={o.id}>
            <div className="oh"><b><Icon name="i-store" /> 禾集商城</b><span className="st">{o.status}</span></div>
            <div className="oi" onClick={() => ctx.openSubView('orderdetail', o.id)}>
              <img src={item?.image ? ctx.imgOf(item.image) : 'images/9.jpg'} alt="" />
              <div className="nm">{item?.name || '禾集优选好物'}<div className="pr">¥<b>{yuan(o.total)}</b></div></div>
            </div>
            <div className="of">
              <button className="btn-ghost" onClick={() => ctx.copyText(String(o.id), '订单号 ' + o.id + ' 已复制')}>复制单号</button>
              <button className="btn-ghost primary" disabled={ctx.orderBusy?.[o.id]} onClick={() => ctx.orderAction(o, btn)}>{ctx.orderBusy?.[o.id]?'处理中…':btn}</button>
            </div>
          </div>
        );
      }) : <Empty text="该状态下暂无订单～" action="去首页逛逛" onAction={() => { ctx.closeSub(); ctx.goTab('home'); }} />}
    </>
  );
}

function OrderDetail({ ctx, id }) {
  const o = ctx.user ? findExplicitOrder(ctx.orders,id) : null;
  if (!o) return <><Hero title="订单详情" sub="订单不存在或暂不可查看"/><Empty text="请返回订单列表重新选择" action="返回" onAction={ctx.closeSub}/></>;
  const item = o.items?.[0];
  return (
    <>
      <Hero title="订单详情" sub={`订单号 ${o.id} · ${o.status}`} />
      <OrderTrack order={o}/>
      <Card title="商品信息">
        {(o.items||[]).map((line,i)=><div key={line.pid??i} style={{display:'flex',gap:12,marginBottom:8}}>
          <img src={line.image?ctx.imgOf(line.image):'images/9.jpg'} style={{width:70,height:70,objectFit:'cover',borderRadius:8}} alt=""/>
          <div><div style={{fontSize:13}}>{line.name} · 共 {line.qty} 件</div><div style={{color:'var(--red)',fontWeight:900,marginTop:6}}>¥{aftersaleLineAmount(line)===null?'—':yuan(aftersaleLineAmount(line))}</div></div>
        </div>)}
      </Card>
      <Card title="订单信息（演示）">
        <div className="form-row"><label>收货人</label><span>{o.recipient}</span></div>
        <div className="form-row"><label>联系电话</label><span>{o.phone}</span></div>
        <div className="form-row"><label>收货地址</label><span>{o.address}</span></div>
        <div className="form-row"><label>商品金额</label><span>¥{yuan(o.total)}</span></div>
        <div className="form-row"><label>运费</label><span>未单独计入</span></div>
        <div className="form-row"><label>演示订单金额</label><b style={{ color: 'var(--red)', fontSize: 16 }}>¥{yuan(o.total)}</b></div>
        <div className="form-row"><label>订单号</label><span>{o.id}</span></div>
        {o.status === '待发货' ? (
          <>
            <button className="btn-main" disabled={ctx.orderBusy?.[o.id]} onClick={() => ctx.cancelOrder(o)}>{ctx.orderBusy?.[o.id]?'处理中…':'取消订单'}</button>
            <button className="btn-ghost" style={{ width: '100%', marginTop: 8 }} disabled={ctx.orderBusy?.[o.id]} onClick={() => ctx.orderAction(o, '催发货')}>催发货</button>
          </>
        ) : null}
        {o.status === '配送中' ? <button className="btn-main" disabled={ctx.orderBusy?.[o.id]} onClick={() => ctx.transitionOrder(o, '已完成')}>{ctx.orderBusy?.[o.id]?'处理中…':'确认收货'}</button> : null}
        {o.status === '已完成' ? (
          <>
            <button className="btn-main" onClick={() => ctx.openSubView('writeReview', { oid: o.id, pid: item?.pid, name: item?.name, image: item?.image })}>去评价</button>
            <button className="btn-ghost" style={{ width: '100%', marginTop: 8 }} onClick={() => ctx.openSubView('aftersaleApply', o.id)}>申请售后</button>
          </>
        ) : null}
        <button className="btn-ghost" style={{ width: '100%', marginTop: 8 }} onClick={() => ctx.openSubView('logistics', o.id)}>查看物流</button>
      </Card>
    </>
  );
}

// ---------------------------------------------------------------- 地址（真实后端）
function Address({ctx}){
  const addrs=ctx.profile?.addresses||[];
  const [confirmId,setConfirmId]=useState(null);
  useEffect(()=>{setConfirmId(null);},[ctx.user?.username]);
  if(!ctx.user)return <><Hero title="收货地址" sub="登录后管理你的地址"/><MainBtn onClick={()=>ctx.requireLogin(()=>{ctx.toast('正在重试同步账号信息…');ctx.reloadOrders();})}>登录或重试</MainBtn></>;
  return <>
    <Hero title="收货地址" icon="i-pin" sub={'共 '+addrs.length+' 个收货地址'}/>
    {addrs.map(a=>{
      const busy=!!ctx.addressBusy?.['address:'+a.id];
      return <div className="addr-card" key={a.id}>
        <div className="an">{a.recipient} <small style={{fontSize:10,background:'none',color:'#999',fontWeight:400}}>{a.phone}</small>{a.is_default&&<small>默认</small>}</div>
        <div className="aa">{a.address}</div>
        <div className="af">
          <span style={{flex:1}}>{busy?'处理中…':a.is_default?'当前默认地址':''}</span>
          <button disabled={busy} onClick={()=>ctx.openSubView('addressEdit',a.id)}>编辑</button>
          <button disabled={busy} onClick={()=>setConfirmId(a.id)}>删除</button>
          <button disabled={busy||!!a.is_default} className="dft" onClick={()=>ctx.defaultAddress(a)}>{a.is_default?'已默认':'设为默认'}</button>
        </div>
        {confirmId===a.id&&<div style={{padding:'8px 0',fontSize:12}} role="alert">
          确认删除此收货地址？
          <button className="btn-ghost" disabled={busy} onClick={()=>setConfirmId(null)}>取消</button>
          <button className="btn-ghost" disabled={busy} onClick={async()=>{if(await ctx.deleteAddress(a))setConfirmId(null);}}>确认删除</button>
        </div>}
      </div>;
    })}
    <MainBtn onClick={()=>ctx.openSubView('addressEdit',0)}>新增收货地址</MainBtn>
  </>;
}
function AddressEdit({ctx,id}){
  const editing=Number(id)>0,invalidId=id!=null&&(!Number.isSafeInteger(Number(id))||Number(id)<0);
  const addr=(ctx.profile?.addresses||[]).find(a=>String(a.id)===String(id));
  const [name,setName]=useState(addr?.recipient||''),[phone,setPhone]=useState(addr?.phone||''),[address,setAddress]=useState(addr?.address||''),[busy,setBusy]=useState(false);
  const inFlight=useRef(false),mounted=useRef(true),initialVersion=useRef(addr?.version);
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
  if(!ctx.user)return <><Hero title="收货地址" sub="登录后才可保存"/><MainBtn onClick={()=>ctx.requireLogin(()=>{ctx.toast('正在重试同步账号信息…');ctx.reloadOrders();})}>登录或重试</MainBtn></>;
  if((invalidId||editing&&(!addr||initialVersion.current!==addr.version))&&!busy)return <><Hero title="编辑地址" sub="地址不存在或已变化"/><MainBtn onClick={ctx.closeSub}>返回</MainBtn></>;
  const submit=async()=>{
    if(inFlight.current)return;
    if(!validAddress({recipient:name.trim(),phone:phone.trim(),address:address.trim()})){ctx.toast('请检查姓名、11位手机号及详细地址');return;}
    inFlight.current=true;setBusy(true);
    try{await ctx.saveAddress({id:editing?addr.id:0,name,phone,address,version:initialVersion.current});}
    finally{inFlight.current=false;if(mounted.current)setBusy(false);}
  };
  return <>
    <Hero title={(editing?'编辑':'新增')+'收货地址'} sub="课程演示，请使用测试收货资料"/>
    <Card title="地址信息">
      <div className="form-row"><label>收货人</label><input disabled={busy} value={name} onChange={e=>setName(e.target.value)} placeholder="请输入测试姓名"/></div>
      <div className="form-row"><label>手机号</label><input disabled={busy} type="tel" maxLength={11} value={phone} onChange={e=>setPhone(e.target.value)} placeholder="请输入测试手机号"/></div>
      <div className="form-row"><label>详细地址</label><input disabled={busy} value={address} onChange={e=>setAddress(e.target.value)} placeholder="省市区 / 街道 / 门牌号"/></div>
    </Card>
    <div style={{padding:'0 10px'}}><button className="btn-main" disabled={busy} onClick={submit}>{busy?'保存中…':'保存地址'}</button></div>
  </>;
}

// ---------------------------------------------------------------- 收藏 / 历史（真实后端）
function Favorites({ ctx }) {
  const favs = ctx.personal?.favorites || [];
  const items = ctx.catalogGoods.filter((g) => favs.includes(g.id)).map(ctx.toGood);
  return (
    <>
      <Hero title="商品收藏" icon="i-heart" sub={`你收藏的 ${items.length} 件好物`} />
      <div className="feed" style={{ display: 'grid' }}>
        {items.length ? items.map((g) => (
          <div className="good" key={g.id}>
            <div onClick={() => ctx.openAd(g)}>
              <img src={g.img} alt="" />
              <div className="body"><div className="name">{g.nm}</div><div className="price"><small>¥</small>{g.pr}</div></div>
            </div>
            <button className="btn-ghost" style={{ width: 'calc(100% - 18px)', margin: '0 9px 9px' }} onClick={() => ctx.toggleFavorite(g.id)}><Icon name="i-heart" /> 已收藏 · 取消</button>
          </div>
        )) : <Empty text="还没有收藏的商品～" action="去首页逛逛" onAction={() => { ctx.closeSub(); ctx.goTab('home'); }} />}
      </div>
    </>
  );
}

function History({ ctx }) {
  const fps = ctx.footprints || [];
  const fmtTs = (ts) => { const d = new Date(ts); const h = String(d.getHours()).padStart(2, '0'); const m = String(d.getMinutes()).padStart(2, '0'); return `${d.getMonth() + 1}-${String(d.getDate()).padStart(2, '0')} ${h}:${m}`; };
  return (
    <>
      <Hero title="历史浏览" icon="i-clock" sub={(ctx.user?'账号记录':'访客当前会话记录')+' · 共 '+fps.length+' 条足迹'} />
      {fps.length ? (
        <>
          <Card title="浏览记录">
            {fps.map((g, i) => (
              <div className="friend" key={i} onClick={() => ctx.openAd(g)}>
                <img src={g.img} alt="" style={{ width: 56, height: 56, borderRadius: 10, objectFit: 'cover' }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <b style={{ fontSize: 13, display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{g.nm}</b>
                  <div style={{ fontSize: 11, color: '#999', marginTop: 3 }}>浏览于 {fmtTs(g.ts)}</div>
                </div>
                <span style={{ color: 'var(--red)', fontSize: 15, fontWeight: 900 }}>¥{g.pr}</span>
              </div>
            ))}
          </Card>
          <MainBtn onClick={()=>ctx.clearBrowsing(false)}>清空足迹</MainBtn>
        </>
      ) : <Empty text="还没有足迹" action="去首页挑好货" onAction={() => { ctx.closeSub(); ctx.goTab('home'); }} />}
    </>
  );
}

// ---------------------------------------------------------------- 修改密码（真实后端）
function ChangePwd({ ctx }) {
  const [cur, setCur] = useState('');
  const [next, setNext] = useState('');
  const [again, setAgain] = useState('');
  const submit = () => {
    if(ctx.passwordBusy)return;
    const error=validatePasswordChange(cur,next);if(error){ctx.toast(error);return;}
    if (next !== again) { ctx.toast('两次输入的新密码不一致'); return; }
    ctx.changePassword(cur, next);
  };
  return (
    <>
      <Hero title="修改密码" icon="i-lock" sub="修改后需使用新密码重新登录" />
      <Card>
        <div className="form-row"><label>原密码</label><input type="password" value={cur} onChange={(e) => setCur(e.target.value)} placeholder="请输入当前密码" autoComplete="current-password" /></div>
        <div className="form-row"><label>新密码</label><input type="password" value={next} onChange={(e) => setNext(e.target.value)} placeholder="至少 8 位" autoComplete="new-password" /></div>
        <div className="form-row"><label>确认新密码</label><input type="password" value={again} onChange={(e) => setAgain(e.target.value)} placeholder="再次输入新密码" autoComplete="new-password" /></div>
      </Card>
      <div className="sub-tip">密码为 8 至 128 位，修改成功后当前登录会话将立即失效。</div>
      <MainBtn onClick={submit} disabled={ctx.passwordBusy}>{ctx.passwordBusy?'正在修改…':'确认修改'}</MainBtn>
    </>
  );
}

// ---------------------------------------------------------------- 商品详情（真实后端商品 + 真实评价 + 真实收藏/加购/下单）
function ProductDetail({ctx,product}) {
  const ad=product||{};
  const real=exactProduct(ctx.catalogGoods,ad.id);
  const [spec, setSpec] = useState('默认款');
  const [qty, setQty] = useState(1);
  const [reviews, setReviews] = useState([]);
  const [reviewLoad,setReviewLoad]=useState('loading'),[reviewRetry,setReviewRetry]=useState(0);
  const mult = spec === '优惠装两件' ? 2 : spec === '家庭装三件' ? 3 : 1;
  const price = real ? yuan(real.price * mult) : (ad.pr || '0.00');
  const old = real ? yuan(Math.round(real.price * mult * 1.4)) : (ad.old || '0.00');
  const nm = real?.name || ad.nm || '禾集优选好物';
  const img = real ? ctx.imgOf(real.image) : (ad.img || 'images/9.jpg');
  const faved = !!(real && (ctx.personal?.favorites || []).includes(real.id));

  useEffect(() => {
    if(!real){setReviews([]);setReviewLoad('unavailable');return;}
    let alive=true;setReviewLoad('loading');
    api('product-reviews',{pid:real.id})
      .then(r=>{if(alive){if(!Array.isArray(r))throw Error('评价数据异常');setReviews(r);setReviewLoad('ready');}})
      .catch(()=>{if(alive){setReviews([]);setReviewLoad('error');}});
    return ()=>{alive=false;};
  },[real?.id,reviewRetry]);

  return (
    <>
      <div className="pd-hero"><img src={img} alt="" /></div>
      <div className="pd-price"><span className="cur">¥</span><b>{price}</b><s>¥{old}</s><span className="pd-badge">产地直发</span></div>
      <div className="pd-title">{nm}</div>
      <div className="pd-tags"><span>{real?.category || '禾集优选'}</span><span>{real?.origin || '产地直发'}</span><span>{real ? `库存 ${real.stock} 件` : '精选好物'}</span><span>7天无理由</span></div>
      <Card title="选择规格" extra={`已选：${spec} ${qty} 件`}>
        <div className="pd-specs">{['默认款', '优惠装两件', '家庭装三件'].map((s) => <span key={s} className={s === spec ? 'on' : ''} onClick={() => setSpec(s)}>{s}</span>)}</div>
        <div className="form-row" style={{ marginTop: 12 }}><label>购买数量</label>
          <div className="qty">
            <button onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
            <span>{qty}</span>
            <button onClick={() => setQty((q) => Math.min(real?.stock ? Math.max(1, Math.floor(real.stock / mult)) : 99, q + 1))}>+</button>
          </div>
        </div>
      </Card>
      <Card title="服务保障">
        <div className="pd-serve"><span><Icon name="i-check" /> 正品保障</span><span><Icon name="i-truck" /> 极速发货</span><span><Icon name="i-wallet" /> 坏果包赔</span><span><Icon name="i-rotate" /> 7天无理由</span></div>
      </Card>
      <Card title="商品评价" extra={reviewLoad==='ready'?`${reviews.length} 条真实评价`:undefined}>
        {reviewLoad==='loading'?<Empty text="正在加载评价…"/>:reviewLoad==='error'?<Empty text="评价加载失败" action="重试" onAction={()=>setReviewRetry(n=>n+1)}/>:reviewLoad==='unavailable'?<Empty text="商品已不可用"/>:reviews.length ? reviews.map((r, i) => (
          <div className="pd-review" key={i}>
            <div className="u"><i>{(r.username || '买')[0]}</i>{r.username || '禾集买家'}<span style={{ marginLeft: 'auto' }}><Stars count={r.rating || 5} /></span></div>
            <p>{r.comment}</p>
            {r.reply ? <div style={{ fontSize: 11, color: '#888', marginTop: 4 }}>商家回复：{r.reply}</div> : null}
            {r.extra ? <div style={{ marginTop: 6, padding: '6px 9px', background: 'var(--paper)', borderRadius: 8, fontSize: 11, color: 'var(--ink-2)' }}><b style={{ color: 'var(--accent)' }}>追评{r.extra_created ? '（' + String(r.extra_created).slice(0, 10) + '）' : ''}：</b>{r.extra}</div> : null}
          </div>
        )) : <Empty text="暂无评价，购买后即可发表第一条评价" />}
      </Card>
      <Card title="图文详情">
        <div style={{ textAlign: 'center', color: '#999', fontSize: 12, lineHeight: 2 }}>
          <img src={img} style={{ width: '100%', borderRadius: 10 }} alt="" /><p>{nm}</p>
          <p>{real?.description || '禾集优选 · 产地直发 · 新鲜到家'}</p>
          <p>规格：{real?.unit || '标准规格'} · 产地：{real?.origin || '产地直发'}</p>
        </div>
      </Card>
      <div className="pd-buybar">
        <button className="pd-ic" onClick={() => ctx.openSubView('shophome')}><span><Icon name="i-store" /></span>店铺</button>
        <button className="pd-ic" onClick={() => ctx.requireLogin(()=>ctx.openSubView('service'))}><span><Icon name="i-comment" /></span>客服</button>
        <button className="pd-ic" onClick={() => ctx.requireLogin(() => real ? ctx.toggleFavorite(real.id) : ctx.toast('商品信息尚不可用，请稍后重试'))}><span><Icon name="i-heart" /></span>{faved ? '已收藏' : '收藏'}</button>
        {real ? (
          <>
            <button className="pd-cart" onClick={() => ctx.requireLogin(() => ctx.changeCart(real.id, qty * mult))}>加入购物车</button>
            <button className="pd-buy" onClick={() => ctx.buyNow({ id: real.id, name: real.name, price: real.price, stock: real.stock }, qty * mult)}>立即购买</button>
          </>
        ) : (
          <>
            <button className="pd-cart" onClick={() => ctx.toast('该商品当前不可购买，请返回刷新')}>加入购物车</button>
            <button className="pd-buy" onClick={() => ctx.toast('该商品当前不可购买，请返回刷新')}>立即购买</button>
          </>
        )}
      </div>
    </>
  );
}

// 主播/作者主页：关注状态持久化 + 后端真实在售商品
function HostPage({ ctx, name }) {
  const info = React.useMemo(() => {
    const s = String(name || '禾集用户');
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    const list = ctx.catalogGoods.length ? ctx.catalogGoods : [];
    const start = h % Math.max(1, list.length);
    const products = Array.from({ length: Math.min(4, list.length) }, (_, i) => list[(start + i * 3) % list.length]).map(ctx.toGood);
    return { fans: (1.2 + (h % 90) / 10).toFixed(1) + '万', products };
  }, [name, ctx.catalogGoods, ctx.toGood]);
  const on = ctx.follows.includes(name);
  return (
    <>
      <div className="host-head">
        <span className="host-av">{String(name)[0]}</span>
        <div className="hi">
          <b>{name}</b>
          <small>禾集号：HEJI_{String(name).length * 7 + 108}{String(name).slice(-2)}</small>
          <span className="fans">{info.fans} 粉丝 · {info.products.length} 件在售好物</span>
        </div>
        <button className={'host-follow' + (on ? ' on' : '')} onClick={() => ctx.toggleFollow(name)}>{on ? '已关注' : '+ 关注'}</button>
      </div>
      <Card title="TA 的好物" extra="点击可进商品详情">
        {info.products.length ? info.products.map((g, i) => (
          <div className="grp-card" key={g.id || i} onClick={() => ctx.openAd(g, 'host')}>
            <img src={g.img} alt="" />
            <div className="gi"><b>{g.nm}</b><p>{g.sold}</p><div className="gp">¥{g.pr}</div></div>
            <span className="btn-ghost">去抢</span>
          </div>
        )) : <Empty text="暂无在售商品" />}
      </Card>
      <Card title="账号动态"><div style={{ fontSize: 12, color: '#888', lineHeight: 1.9 }}>{name} 正在分享禾集产地好物，关注后开播会第一时间提醒你。</div></Card>
    </>
  );
}

export default function SubView({ view, arg, ctx }) {
  switch (view) {
    case 'checkout': return <Checkout ctx={ctx} />;
    case 'paypwd': return <PayPwd ctx={ctx} />;
    case 'payloading': return <div className="pay-loading"><div className="spinner" /><p>正在提交演示订单，请稍候…</p></div>;
    case 'paysuccess': return <PaySuccess ctx={ctx} />;
    case 'cart': return <Cart ctx={ctx} />;
    case 'orders': return <Orders ctx={ctx} />;
    case 'orderdetail': return <OrderDetail ctx={ctx} id={arg} />;
    case 'address': return <Address ctx={ctx} />;
    case 'addressEdit': return <AddressEdit ctx={ctx} id={arg} />;
    case 'favorites': return <Favorites ctx={ctx} />;
    case 'history': return <History ctx={ctx} />;
    case 'changepwd': return <ChangePwd ctx={ctx} />;
    case 'productdetail': return <ProductDetail ctx={ctx} product={arg}/>;
    case 'host': return <HostPage ctx={ctx} name={arg} />;
    case 'shophome': return <ShopHome ctx={ctx} arg={arg} />;
    case 'contacts': return <Contacts ctx={ctx} />;
    case 'moments': return <Moments ctx={ctx} />;
    case 'scan': return <ScanView ctx={ctx} />;
    case 'seeds': return <SeedsView ctx={ctx} />;
    default: return <GenericSubView view={view} arg={arg} ctx={ctx} />;
  }
}

// ---------------------------------------------------------------- 其余二级页（全部与持久化状态/真实后端联动）
function GenericSubView({ view, arg, ctx }) {
  const s = ctx.subState;
  const u = ctx.userState || {};
  const set = (patch) => ctx.setSub({ ...s, ...patch });
  const patch = (fn) => ctx.patchUserState(fn);

  switch (view) {
    case 'recharge': {
      const amts = [50, 100, 200, 300, 500, 1000];
      return (
        <>
          <Hero title="话费充值中心" icon="i-phone" sub="全网号码 · 官方直充 · 9.5 折起" />
          <Card title="充值号码">
            <div className="form-row"><label>手机号</label><input id="phoneNo" type="tel" maxLength={11} placeholder="请输入要充值的手机号" /></div>
            <div className="form-row"><label>运营商</label><span style={{ color: '#888' }}>自动识别（移动 / 联通 / 电信）</span></div>
          </Card>
          <Card title="选择面额" extra="全场 9.5 折">
            <div className="amt-grid">{amts.map((a) => <div key={a} className={'amt-btn ' + (a === s.rechargeAmt ? 'on' : '')} onClick={() => set({ rechargeAmt: a })}><b>¥{a}</b><small>实付 ¥{(a * .95).toFixed(1)}</small></div>)}</div>
            <button className="btn-main" onClick={() => {
              const p = document.getElementById('phoneNo')?.value?.trim() || '';
              if (!/^1\d{10}$/.test(p)) { ctx.toast('请输入正确的 11 位手机号'); return; }
              ctx.startPay((s.rechargeAmt * .95).toFixed(2), '话费充值 ' + p, 'recharge');
            }}>确认充值 ¥{(s.rechargeAmt * .95).toFixed(1)}</button>
          </Card>
        </>
      );
    }
    case 'sign': {
      return <SignRewards userState={u} onClaim={ctx.claimSign} busy={ctx.signBusy} page />;
    }
    case 'invite': {
      const myInvites = u.invites || [];
      return (
        <>
          <Hero title="邀好友 · 得红包" icon="i-gift" sub="每邀 1 位好友得 ¥10 · 多邀多得上不封顶" />
          <Card title="邀请进度" extra={`${myInvites.length}/5 人`}>
            <div className="progress"><i style={{ width: Math.min(100, myInvites.length * 20) + '%' }} /></div>
            <div style={{ fontSize: 12, color: '#888' }}>{myInvites.length < 5 ? `再邀 ${5 - myInvites.length} 人即可解锁 ¥50 额外大奖` : '已解锁 ¥50 额外大奖'}</div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}><input id="inviteCode" defaultValue={u.inviteCode || 'HJ2026MI'} readOnly style={{ flex: 1, border: '1px solid #eee', borderRadius: 8, padding: '9px 12px', fontSize: 13, color: '#555' }} /><button className="btn-ghost" onClick={() => ctx.copyText(u.inviteCode || 'HJ2026MI', '邀请码已复制，快分享给好友')}>复制邀请码</button></div>
            <button className="btn-main" onClick={() => {
              const name = '好友' + (myInvites.length + 1);
              patch((p) => ({ invites: [...(p.invites || []), { name, ts: Date.now() }], wallet: Number(p.wallet || 0) + 1000 }));
              ctx.toast('好友助力成功！+¥10 已到账');
              ctx.confetti();
            }}>模拟好友助力 +1 <Icon name="i-group" /></button>
          </Card>
          <Card title="已邀请好友">
            {myInvites.length ? myInvites.map((f, i) => <div className="friend" key={i}><span className="av">{f.name[0]}</span>{f.name}<span className="tm">刚刚</span></div>) : <Empty text="还没有邀请记录" />}
          </Card>
        </>
      );
    }
    case 'monthcard': {
      const card = u.monthCard;
      return (
        <>
          <Hero title="省钱月卡" icon="i-crown" sub="每月 4 张券 · 开通即返券包" />
          <Card title="月卡权益">
            <div className="fee-line"><span>月卡价格</span><b>¥9.90 / 月</b></div>
            <div className="fee-line"><span>每月券包</span><b>4 张（满 20 / 50 / 100 可用）</b></div>
            <div className="fee-line"><span>累计已省</span><b style={{ color: 'var(--red)' }}>¥{yuan(card?.saved || 0)}</b></div>
            <div className="fee-line"><span>开通状态</span><b>{card?.opened ? '已开通 · ' + card.opened : '未开通'}</b></div>
          </Card>
          {card?.opened ? (
            <>
              <Card title="我的月卡券">
                {(u.coupons || []).filter((c) => c.from === 'monthcard').map((c) => <div className="fee-line" key={c.id}><span>{c.name} · {c.cond}</span><b style={{ color: 'var(--red)' }}>¥{c.amount}</b></div>)}
                {!(u.coupons || []).some((c) => c.from === 'monthcard') ? <Empty text="本月券已使用" /> : null}
              </Card>
              <MainBtn onClick={() => ctx.openSubView('coupons')}>查看我的优惠券</MainBtn>
            </>
          ) : (
            <MainBtn onClick={() => {
              const tokens = [
                { id: 'mc20', name: '月卡满减券', amount: 5, cond: '满 20 元可用', expire: '2026-12-31', status: '可用', from: 'monthcard' },
                { id: 'mc50', name: '月卡生鲜券', amount: 10, cond: '满 50 元可用', expire: '2026-12-31', status: '可用', from: 'monthcard' },
                { id: 'mc100', name: '月卡全场券', amount: 20, cond: '满 100 元可用', expire: '2026-12-31', status: '可用', from: 'monthcard' },
                { id: 'mc200', name: '月卡大额券', amount: 30, cond: '满 200 元可用', expire: '2026-12-31', status: '可用', from: 'monthcard' },
              ];
              patch((p) => ({
                monthCard: { opened: today(), saved: 0 },
                coupons: [...tokens.filter((t) => !(p.coupons || []).some((c) => c.id === t.id)), ...(p.coupons || [])],
              }));
              ctx.toast('月卡开通成功！4 张券已放入账户');
              ctx.coins();
            }}>开通月卡 ¥9.90（演示）</MainBtn>
          )}
        </>
      );
    }
    case 'bargain': {
      const target = ctx.catalogGoods[0];
      const b = u.bargain || { off: 0, done: false };
      const price = target ? Math.max(0, target.price / 100 - b.off) : 0;
      return (
        <>
          <Hero title="砍价免费拿" icon="i-gift" sub="邀请好友帮忙砍，砍到底领无门槛券" />
          {target ? (
            <Card title="砍价商品">
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <img src={ctx.imgOf(target.image)} style={{ width: 72, height: 72, borderRadius: 10, objectFit: 'cover' }} alt="" />
                <div style={{ flex: 1 }}><b style={{ fontSize: 13 }}>{target.name}</b><div style={{ fontSize: 11, color: '#999', marginTop: 4 }}>原价 ¥{yuan(target.price)}</div><div style={{ color: 'var(--red)', fontSize: 20, fontWeight: 900, marginTop: 4 }}>¥{price.toFixed(2)}</div></div>
              </div>
              <div className="progress" style={{ marginTop: 14 }}><i style={{ width: Math.min(100, Math.round(b.off / (target.price / 100) * 100)) + '%' }} /></div>
              <div style={{ fontSize: 12, color: '#888', marginTop: 6 }}>已砍 ¥{b.off.toFixed(2)} · {b.done ? '已砍到底，奖励已发放' : `还差 ¥${price.toFixed(2)}`}</div>
              {!b.done ? <button className="btn-main" style={{ marginTop: 12 }} onClick={() => {
                const cut = Math.min(price, 3 + Math.floor(Math.random() * 6));
                const nextOff = Number((b.off + cut).toFixed(2));
                const done = nextOff >= target.price / 100 - 0.001;
                patch((p) => ({
                  bargain: { off: nextOff >= target.price / 100 ? target.price / 100 : nextOff, done },
                  coupons: done && !(p.coupons || []).some((c) => c.id === 'bargain9')
                    ? [{ id: 'bargain9', name: '砍价无门槛券', amount: 9, cond: '无门槛 · 全场可用', expire: '2026-12-31', status: '可用', from: 'bargain' }, ...(p.coupons || [])]
                    : (p.coupons || []),
                }));
                ctx.toast(done ? '砍价成功！¥9 无门槛券已放入账户' : `砍掉 ¥${cut.toFixed(2)}，再邀好友助力`);
                if (done) ctx.confetti();
              }}>{'砍一刀'}</button> : <MainBtn onClick={() => ctx.openSubView('coupons')}>查看我的优惠券</MainBtn>}
            </Card>
          ) : <Empty text="暂无可砍价商品" />}
        </>
      );
    }
    case 'coupons': {
      const ct = ['可用', '已用', '过期'];
      const list = (u.coupons || []).filter((x) => x.status === s.couponFilter);
      return (
        <>
          <div className="sub-tabs">{ct.map((t) => <span key={t} className={t === s.couponFilter ? 'on' : ''} onClick={() => set({ couponFilter: t })}>{t}</span>)}</div>
          {list.length ? list.map((x) => <div className={'coupon ' + (x.status === '已用' ? 'used' : '') + ' ' + (x.status === '过期' ? 'expired' : '')} key={x.id || x.name}><div className="l"><b>¥{x.amount}</b><small>{x.cond}</small></div><div className="r"><b>{x.name}</b><p>禾集商城 · {x.expire}</p>{x.status === '可用' ? <button className="btn-ghost" onClick={() => ctx.toast('暂未开通优惠券核销，结算不会自动抵扣')}>去使用</button> : null}</div></div>) : <Empty text="暂无该状态优惠券" action="去领券中心" onAction={() => ctx.openSubView('couponcenter')} />}
        </>
      );
    }
    case 'couponcenter': {
      // 券 id 按商家券模板的固定序号生成：暂停/恢复投放不会改变其它券的 id，
      // 否则已领取标记会串到别的券上。
      const fromMerchant = (ctx.merchantState?.coupons || []).map((c, i) => ({
        id: 'm' + i, amount: c.amt, cond: c.cond, name: c.nm, expire: '2026-12-31', on: c.on,
      })).filter((c) => c.on);
      const builtin = [
        { id: 'b5', amount: 5, cond: '满 20 可用', name: '全场通用券' },
        { id: 'b10', amount: 10, cond: '满 50 可用', name: '生鲜专享券' },
        { id: 'b88', amount: 88, cond: '满 500 可用', name: '国补叠加券' },
        { id: 'b3', amount: 3, cond: '无门槛', name: '新客专享券' },
      ].map((c) => ({ ...c, expire: '2026-12-31' }));
      const cs = [...fromMerchant, ...builtin];
      return (
        <>
          <Hero title="领券中心" icon="i-coupon" sub="领券下单，叠加更省" />
          {cs.map((c) => {
            const got = (u.claimedCoupons || []).includes(c.id);
            return <div className="claim-coupon" key={c.id}><div className="cl"><b>¥{c.amount}</b><small>{c.cond}</small></div><div className="cr"><b>{c.name}</b><p>禾集商城 · 有效期至 {c.expire}</p><button className={got ? 'got' : ''} onClick={() => ctx.requireLogin(async()=>{
              const r=await ctx.confirmUserState(p=>addCouponToState(p,c));
              if(!r)return;
              if(!r.changed){ctx.toast('该券已领取');return;}
              ctx.toast('领券成功！已放入我的优惠券');ctx.confetti();
            })}>{got ? '已领取' : '立即领取'}</button></div></div>;
          })}
          <MainBtn onClick={() => ctx.requireLogin(()=>ctx.openSubView('coupons'))}>查看我的优惠券</MainBtn>
        </>
      );
    }
    case 'aftersale': {
      const list = (u.aftersales || []).slice().reverse();
      return (
        <>
          <Hero title="退款 / 售后" icon="i-rotate" sub="演示售后申请记录 · 不发生真实退款" />
          <Card title="售后列表">
            {list.length ? list.map((a, i) => <div className="friend" key={i}><span className="av"><Icon name="i-package" /></span><div style={{ flex: 1 }}><b style={{ fontSize: 13 }}>{a.name} · {a.type}</b><div style={{ fontSize: 11, color: '#999', marginTop: 3 }}>{a.reason} · 申请于 {String(a.created).slice(0, 16)}</div></div><span style={{ color: '#ff7a18', fontSize: 12 }}>{a.status}</span></div>) : <Empty text="暂无售后申请" />}
          </Card>
          <MainBtn onClick={() => ctx.requireLogin(()=>ctx.openSubView('service'))}>联系客服处理售后</MainBtn>
        </>
      );
    }
    case 'aftersaleApply': return <AftersaleApply ctx={ctx} id={arg}/>;
    case 'shops': {
      const shops = ['禾集官方旗舰店', '鲜果直供', '禾集家纺', '云南味道'];
      const mine = u.shopFollows || shops;
      return (
        <>
          <Hero title="店铺关注" icon="i-store" sub={`已关注 ${mine.length} 家店铺`} />
          <Card>{shops.map((sp) => {
            const on = mine.includes(sp);
            return <div className="friend" key={sp}><span className="av">{sp[0]}</span><div style={{ flex: 1 }}><b style={{ fontSize: 13 }}>{sp}</b><div style={{ fontSize: 11, color: '#999', marginTop: 3 }}>禾集认证店铺 · 产地直发</div></div><button className="btn-ghost" onClick={() => ctx.openSubView('shophome', sp)}>进店</button><button className="btn-ghost" onClick={() => patch((p) => ({
              shopFollows: on ? (p.shopFollows || shops).filter((x) => x !== sp) : [...(p.shopFollows || []), sp],
            }))}>{on ? '已关注' : '+ 关注'}</button></div>;
          })}</Card>
        </>
      );
    }
    case 'settings': {
      const keys = ['通知消息', '支付振动', '夜间模式'];
      const bytes = JSON.stringify({ footprints: u.footprints || [], searchHistory: u.searchHistory || [] }).length;
      return (
        <>
          <Hero title="设置" icon="i-settings" sub={ctx.user?'账号 · 隐私 · 通用':'访客夜间模式本机保存；其他设置登录后保存'} />
          <Card title="账号与安全">
            <div className="setting-row" onClick={() => ctx.openSubView('account')}>账号信息 <span className="sv">{ctx.user?.username || '未登录'} </span></div>
            <div className="setting-row" onClick={() => ctx.requireLogin(() => ctx.openSubView('address'))}>收货地址 <span className="sv">{ctx.profile?.addresses?.length || 0} 个 </span></div>
            <div className="setting-row" onClick={() => ctx.openSubView('privacy')}>隐私设置 <span className="sv"></span></div>
          </Card>
          <Card title="通用">
            {keys.map((k) => <div className="setting-row" key={k}>{k}<div className={'switch ' + (ctx.displaySettings?.[k] ? 'on' : '')} aria-busy={!!ctx.settingsBusy?.[k]} onClick={()=>ctx.toggleSetting(k)}><i /></div></div>)}
            <div className="setting-row" onClick={()=>ctx.clearBrowsing(true)}>清除浏览与搜索记录 <span className="sv">{(bytes / 1024).toFixed(1)} KB </span></div>
            <div className="setting-row" onClick={() => ctx.openSubView('scan')}>扫一扫 <span className="sv"></span></div>
            <div className="setting-row" onClick={() => ctx.openSubView('about')}>关于禾集 <span className="sv">v1.0.0 </span></div>
            {ctx.user ? <div className="setting-row" onClick={() => { ctx.logout(); }}>切换账号 <span className="sv"></span></div> : null}
            {ctx.user ? <div className="setting-row" onClick={ctx.logout}>退出登录 <span className="sv"></span></div> : null}
          </Card>
        </>
      );
    }
    case 'account': {
      const spent = ctx.orders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
      return (
        <>
          <Hero title="账号信息" icon="i-user" sub="禾集账号 · 数据安全保存" />
          <Card title="基本资料">
            <div className="setting-row">用户名 <span className="sv">{ctx.user?.username || '游客'}</span></div>
            <div className="setting-row">禾集号 <span className="sv">heji_{ctx.user?.username || 'guest'}</span></div>
            <div className="setting-row">绑定手机 <span className="sv">{ctx.profile?.phone || '未绑定'}</span></div>
            <div className="setting-row">账号状态 <span className="sv" style={{ color: 'var(--red)' }}>正常 <Icon name="i-check" /></span></div>
          </Card>
          <Card title="消费概况">
            <div className="setting-row">历史订单 <span className="sv">{ctx.orders.length} 笔</span></div>
            <div className="setting-row">累计消费 <span className="sv">¥{yuan(spent)}</span></div>
            <div className="setting-row">钱包演示余额 <span className="sv">¥{cash(walletTotal(u))}</span></div>
          </Card>
          {ctx.user ? (
            <Card title="账号安全">
              <div className="setting-row" onClick={() => ctx.openSubView('changepwd')}>修改密码 <span className="sv"></span></div>
              <div className="setting-row" onClick={() => ctx.openSubView('address')}>收货地址管理 <span className="sv">{ctx.profile?.addresses?.length || 0} 个 </span></div>
            </Card>
          ) : null}
        </>
      );
    }
    case 'privacy':
      return (
        <>
          <Hero title="隐私设置" icon="i-lock" sub="管理你的数据与授权" />
          <Card title="隐私开关">{['个性化推荐', '通讯录'].map((k) => <div className="setting-row" key={k}>{k}<div className={'switch ' + (ctx.displaySettings?.[k] ? 'on' : '')} aria-busy={!!ctx.settingsBusy?.[k]} onClick={()=>ctx.toggleSetting(k)}><i /></div></div>)}</Card>
          <Card title="数据与授权">
            <div className="setting-row" onClick={() => ctx.openSubView('doc', 'collection')}>个人信息收集清单 <span className="sv"></span></div>
            <div className="setting-row" onClick={() => ctx.openSubView('doc', 'share')}>第三方信息共享清单 <span className="sv"></span></div>
            <div className="setting-row" onClick={() => ctx.openSubView('doc', 'privacy')}>隐私政策 <span className="sv"></span></div>
          </Card>
        </>
      );
    case 'about':
      return (
        <>
          <Hero title="关于禾集" icon="i-leaf" sub="好货低价 · 农副产品优选" />
          <Card style={{ textAlign: 'center' }}><div style={{ textAlign: 'center', padding: '26px 14px' }}><div style={{ fontSize: 44 }}><Icon name="i-leaf" /></div><b style={{ fontSize: 18 }}>禾集 · 惠购狂欢节</b><p style={{ color: '#999', fontSize: 12, lineHeight: 1.9, margin: '10px 0' }}>v1.0.0（课程设计演示版）<br />商品、订单、评价、地址与活动状态均持久化于后端</p></div></Card>
          <Card title="更多信息">
            <div className="setting-row" onClick={() => ctx.toast('当前已是最新版本 v1.0.0')}>检查更新 <span className="sv">v1.0.0 </span></div>
            <div className="setting-row" onClick={async (e) => {
              const row = e.currentTarget;
              row.querySelector('.sv').textContent = '检测中… ';
              const t0 = performance.now();
              try {
                await fetch('/health', { cache: 'no-store' });
                const ms = Math.round(performance.now() - t0);
                row.querySelector('.sv').textContent = `${ms} ms `;
                ctx.toast(ms < 500 ? `网络诊断完成：服务响应 ${ms} ms，连接正常` : `网络诊断完成：响应 ${ms} ms，网络较慢`);
              } catch {
                row.querySelector('.sv').textContent = '失败 ';
                ctx.toast('网络诊断失败：无法连接到禾集服务');
              }
            }}>网络诊断 <span className="sv"></span></div>
            <div className="setting-row" onClick={() => ctx.requireLogin(()=>ctx.openSubView('service'))}>联系客服 <span className="sv"></span></div>
            <div className="setting-row" onClick={() => ctx.openSubView('doc', 'terms')}>用户协议 <span className="sv"></span></div>
          </Card>
        </>
      );
    case 'doc': {
      const docs = {
        collection: ['个人信息收集清单', '禾集仅收集完成交易必需的账号名、密码摘要、收货人姓名、联系电话、收货地址与订单记录。购物车、收藏、浏览足迹与活动状态保存于账号下，可在「设置」中的清除缓存或「历史浏览」中清空。'],
        share: ['第三方信息共享清单', '本页面为课程设计本地演示，不向任何第三方共享个人信息；支付收银台为模拟流程，不涉及真实资金划转。'],
        privacy: ['隐私政策', '密码经 PBKDF2-HMAC-SHA256 加盐后保存，会话令牌仅存于本机浏览器。退出登录或修改密码后旧会话立即失效。演示数据仅用于本机或云原生预览，请勿填写真实敏感信息。'],
        terms: ['用户协议', '禾集为农副产品订购系统课程设计演示项目，所有商品、价格、订单与活动均为演示数据，不构成真实交易。请使用虚构收货信息与测试密码。'],
      };
      const [t, body] = docs[arg] || docs.terms;
      return <><Hero title={t} icon="i-file-text" sub="禾集 · 条款说明" /><Card title={t}><div style={{ fontSize: 13, color: '#666', lineHeight: 2 }}>{body}</div></Card></>;
    }
    case 'logistics': {
      const o=ctx.user?findExplicitOrder(ctx.orders,arg):null;
      if(!o)return <><Hero title="物流详情" sub="订单不存在或暂不可查看"/><Empty text="请返回订单列表重新选择" action="返回" onAction={ctx.closeSub}/></>;
      return <><Hero title="物流详情" icon="i-truck" sub={'订单 '+o.id+' · '+o.status}/>
        <OrderTrack order={o}/>
        <Card title="收货信息"><div style={{fontSize:12,color:'#666',lineHeight:1.8}}>{o.recipient} {o.phone}<br/>{o.address}</div></Card>
        <MainBtn onClick={()=>ctx.requireLogin(()=>ctx.openSubView('service'))}>联系客服</MainBtn>
      </>;
    }
    case 'writeReview': return <WriteReview ctx={ctx} arg={arg} />;
    case 'myReviews': {
      const rs = [];
      (ctx.orders || []).forEach((o) => (o.items || []).forEach((it) => {
        if (it.rating) rs.push({ oid: o.id, pid: it.pid, nm: it.name, img: it.image, s: it.rating, t: it.comment, d: String(it.review_created || '').slice(0, 10), reply: it.reply, extra: it.extra, ed: String(it.extra_created || '').slice(0, 10), done: o.status === '已完成' });
      }));
      return (
        <>
          <Hero title="我的评价" icon="i-star" sub={`共 ${rs.length} 条评价`} />
          <Card>{rs.length ? rs.map((r, i) => (
            <div className="pd-review" key={i}>
              <div className="u">{(ctx.user?.username || '我')} <span style={{ marginLeft: 'auto' }}><Stars count={r.s} /></span></div>
              <p>{r.t}</p>
              <small style={{ color: '#bbb' }}>{r.d} · {r.nm}</small>
              {r.reply ? <div style={{ marginTop: 8, padding: '8px 10px', background: 'var(--paper)', borderRadius: 10, fontSize: 12, color: 'var(--muted)' }}><b style={{ color: 'var(--ink)' }}>商家回复：</b>{r.reply}</div> : null}
              {r.extra ? (
                <div style={{ marginTop: 8, padding: '8px 10px', background: 'var(--accent-tint, #FCF0ED)', borderRadius: 10, fontSize: 12, color: 'var(--ink-2)' }}>
                  <b style={{ color: 'var(--accent)' }}>追评（{r.ed}）：</b>{r.extra}
                </div>
              ) : r.done ? (
                <button className="btn-ghost" style={{ marginTop: 8 }} onClick={() => ctx.openSubView('writeReview', { oid: r.oid, pid: r.pid, name: r.nm, image: r.img, append: true })}>写追评</button>
              ) : null}
            </div>
          )) : <Empty text="还没有评价" action="去我的订单" onAction={() => ctx.openSubView('orders')} />}</Card>
        </>
      );
    }
    case 'groupbuy': {
      const groups = (ctx.merchantState?.groups || []).filter((g) => g.on);
      const list = groups.length ? groups.map((g) => ctx.catalogGoods.find((x) => x.id === g.gid)).filter(Boolean).map(ctx.toGood) : [];
      return (
        <>
          <Hero title="我的拼单" icon="i-group" sub="商家开启的拼团好物" />
          {list.length ? list.map((g, i) => <div className="grp-card" key={g.id}><img src={g.img} alt="" /><div className="gi"><b>{g.nm}</b><p>2人团 · {groups[i]?.top ? '推荐活动' : '好友拼单'}</p><div className="gp">¥{g.pr}</div></div><button className="btn-ghost" onClick={() => ctx.openAd(g)}>去拼单</button></div>) : <Empty text="暂无进行中的拼团" />}
          <MainBtn onClick={() => ctx.openSubView('invite')}>邀请好友得红包</MainBtn>
        </>
      );
    }
    case 'service':
      return ctx.user ? <ServiceChatView ctx={ctx}/> : <><Hero title="专属客服" sub="登录后留言，商家后台可查看并回复"/><MainBtn onClick={()=>ctx.requireLogin(()=>{ctx.toast('正在重试同步账号信息…');ctx.reloadOrders();})}>登录或重试</MainBtn></>;
    case 'train':
      return <TrainView ctx={ctx} />;
    case 'trainBook': {
      const t = arg || s.bookTrain || ['G6022', '08:00', '10:28', '¥79.5'];
      const [psg, setPsg] = useState(ctx.user?.username || '乘客');
      const [seat, setSeat] = useState('二等座');
      return (
        <>
          <Hero title="车票预订" icon="i-train" sub={`${t[0]} · ${t[1]} 开`} />
          <Card title="车次信息"><div className="fee-line"><span>车次</span><b>{t[0]}</b></div><div className="fee-line"><span>时间</span><b>{t[1]} - {t[2]}</b></div><div className="fee-line"><span>票价</span><b style={{ color: 'var(--red)' }}>{t[3]}</b></div></Card>
          <Card title="乘客信息"><div className="form-row"><label>乘客</label><input value={psg} onChange={(e) => setPsg(e.target.value)} placeholder="请输入乘客姓名" /></div><div className="form-row"><label>席别</label><select value={seat} onChange={(e) => setSeat(e.target.value)}><option>二等座</option><option>一等座</option><option>商务座</option></select></div></Card>
          <MainBtn onClick={() => {
            if (!psg.trim()) { ctx.toast('请填写乘客姓名'); return; }
            patch((p) => ({ trainOrders: [{ id: 'TR' + Date.now(), train: t[0], from: t[4] || '深圳', to: t[5] || '广州', time: t[1] + '-' + t[2], price: t[3], psg: psg.trim(), seat, created: today() }, ...(p.trainOrders || [])] }));
            ctx.toast('车票已预订，可在「车票订单」查看');
            ctx.openSubView('trainOrders');
          }}>提交订单</MainBtn>
        </>
      );
    }
    case 'trainOrders': {
      const list = u.trainOrders || [];
      return (
        <>
          <Hero title="车票订单" icon="i-train" sub={`共 ${list.length} 张车票`} />
          <Card title="预订记录">
            {list.length ? list.map((t) => <div className="friend" key={t.id}><span className="av"><Icon name="i-train" /></span><div style={{ flex: 1 }}><b style={{ fontSize: 13 }}>{t.from} 至 {t.to} · {t.train}</b><div style={{ fontSize: 11, color: '#999', marginTop: 3 }}>{t.time} · {t.psg} · {t.seat}</div></div><b style={{ color: 'var(--red)' }}>{t.price}</b></div>) : <Empty text="暂无车票订单" action="去查询车票" onAction={() => ctx.openSubView('train')} />}
          </Card>
        </>
      );
    }
    case 'livelist':
      return (
        <>
          <Hero title="全部直播" icon="i-radio" sub={`${LIVES.length} 个直播间正在开播`} />
          <div className="live-grid">{LIVES.map((l, i) => <div className="lcard" key={i} onClick={() => ctx.openLiveRoom(i)}><div className="lcover"><div className="lc" style={{ backgroundImage: `url(${l.img})` }} /><div className="lbadge"><i />直播中</div><div className="lview"><Icon name="i-eye" /> {l.view}</div></div><div className="linfo"><div className="t">{l.t}</div><div className="host"><span>{l.host}</span><b>进入</b></div></div></div>)}</div>
        </>
      );
    case 'chat': {
      const c = CHATS[Number(arg) || 0] || CHATS[0];
      return <DemoChatView title={c.n} sample={c.p}/>;
    }
    case 'showcase':
      return <><Hero title="商品橱窗" icon="i-bag" sub="主播推荐的好物 · 限时福利价" /><div className="feed" style={{ display: 'grid' }}>{ctx.catalogGoods.map((g, i) => <GoodCard key={g.id} g={ctx.toGood(g)} idx={i} ctx={ctx} />)}</div></>;
    case 'share': {
      const ch = [['i-wechat', '微信'], ['i-moments', '朋友圈'], ['i-qq', 'QQ'], ['i-weibo', '微博'], ['i-link', '复制链接'], ['i-sms', '短信']];
      return (
        <>
          <Hero title="分享好物" icon="i-share" sub="把优惠分享给好友，一起省钱" />
          <Card><div style={{ fontSize: 13, textAlign: 'center', color: '#666' }}>禾集 · 惠购狂欢节<br />产地好货低价直发，快来一起抢！</div><div className="share-grid">{ch.map((x) => <div key={x[1]} onClick={() => {
            if (x[1] === '复制链接') { ctx.copyText(SHARE_LINK, '分享链接已复制'); return; }
            if (navigator.share) navigator.share({title:'禾集',url:SHARE_LINK}).catch(()=>ctx.toast('分享已取消或失败'));
            else ctx.toast('该分享渠道未接入，请复制链接后手动分享');
          }}><span className="em"><Icon name={x[0]} /></span>{x[1]}</div>)}</div></Card>
        </>
      );
    }
    case 'shareResult': {
      const sh = (u.shares || [])[u.shares.length - 1] || '微信';
      return (
        <>
          <div className="sub-hero" style={{ textAlign: 'center', padding: '34px 16px' }}><h3><Icon name="i-check" /> 分享成功</h3><p>已分享到 {sh}</p></div>
          <Card><div style={{ textAlign: 'center' }}><div style={{ fontSize: 44 }}><Icon name="i-tag" /></div><b>禾集 · 惠购狂欢节</b><p style={{ color: '#999', fontSize: 12, lineHeight: 1.8, margin: '8px 0' }}>产地好货低价直发，快来一起抢！<br />好友通过你的邀请码注册下单，你得 ¥10 奖励</p><div style={{ fontSize: 12, color: 'var(--red)' }}>已累计分享 {(u.shares || []).length} 次</div></div>
          <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px dashed var(--line-2, #eee)', textAlign: 'center' }}>
            <div style={{ fontSize: 11, color: '#999', marginBottom: 8 }}>本次分享链接</div>
            <div style={{ fontSize: 12, color: 'var(--ink-2, #555)', wordBreak: 'break-all', lineHeight: 1.7 }}>{SHARE_LINK}</div>
            <button className="btn-ghost" style={{ marginTop: 10 }} onClick={() => ctx.copyText(SHARE_LINK, '分享链接已复制')}>复制分享链接</button>
          </div></Card>
          <MainBtn onClick={() => ctx.openSubView('invite')}>查看邀请奖励</MainBtn>
        </>
      );
    }
    case 'channel': {
      const mode=typeof arg==='object'&&arg?arg.mode:null;
      const cat=(typeof arg==='object'&&arg?arg.cat:arg)||'精选频道';
      let list = ctx.catalogGoods;
      // 秒杀报名用于筛选商品；后端尚不支持活动成交价。
      const skMap = {};
      if(mode==='price'||mode==='stock')list=categoryGoods(list,cat,mode);
      else if (cat === '限时秒杀') {
        (ctx.merchantState?.seckills || []).filter((x) => x.status !== '下架').forEach((x) => { skMap[x.gid] = Number(x.price); });
        list = Object.keys(skMap).length ? list.filter((g) => skMap[g.id]) : list.slice(0, 4);
      } else if (cat === '9块9特卖') list = list.filter((g) => g.price <= 999);
      else if (cat === '潮流好价') list = list.filter((g) => g.price >= 2000);
      else if (cat !== '优惠券可用商品' && cat !== '精选频道') list = list.filter((g) => g.category === cat);
      return <><Hero title={mode?cat+' · '+(categoryModeTitle[mode]||'频道'):cat} sub={mode==='price'?'按实际商品价格从低到高':mode==='stock'?'仅有货商品，按实际库存数量从高到低':cat==='限时秒杀'?'活动价格暂未启用，显示实际结算价':'禾集精选 · 好货低价 · 产地直发'} /><div className="feed" style={{ display: 'grid' }}>{list.length ? list.map((g, i) => {
        const good = ctx.toGood(g);
        return <GoodCard key={g.id} g={good} idx={i} ctx={ctx} />;
      }) : <Empty text="该频道暂无商品" />}</div></>;
    }
    case 'search': return <SearchView ctx={ctx} />;
    case 'vege': {
      const list = ctx.catalogGoods.filter((g) => g.category === '新鲜蔬菜' || g.category === '时令水果');
      return <><Hero title="禾集买菜" sub="低价鲜菜 · 产地直发 · 明天自提" green /><div className="feed" style={{ display: 'grid' }}>{list.map((g, i) => <GoodCard key={g.id} g={ctx.toGood(g)} idx={i} ctx={ctx} />)}</div></>;
    }
    case 'loan': return <LoanView ctx={ctx} />;
    case 'loanaudit': return <LoanAuditView ctx={ctx}/>;
    case 'loansuccess':
      return (
        <>
          <div className="success-wrap"><div className="success-ic"><Icon name="i-check" /></div><h3>模拟借款流程完成</h3><div className="bigamount">¥ {s.loanAmt.toLocaleString()}</div>
            <div className="payee" style={{ textAlign: 'left', maxWidth: 300, margin: '0 auto' }}><span>模拟借款期数</span><b>{s.loanTerm} 期（按月还）</b></div>
          </div>
          <div style={{ padding: '12px 10px' }}><button className="btn-main" onClick={() => ctx.openSubView('repayplan')}>查看还款计划</button><button className="btn-ghost" style={{ width: '100%', marginTop: 8 }} onClick={ctx.closeSub}>完成</button><div style={{ textAlign: 'center', fontSize: 10, color: '#aaa', marginTop: 10 }}>演示放款 · 无真实资金划转</div></div>
        </>
      );
    case 'repayplan': {
      const a = s.loanAmt, term = s.loanTerm, ti = (a * 0.0002 * term * 30).toFixed(2), each = ((a + Number(ti)) / term).toFixed(2);
      const d = new Date();
      return (
        <>
          <Hero title="还款计划" sub={`借款 ¥${a.toLocaleString()} · 分 ${term} 期 · 演示数据`} />
          <Card title="每期账单" extra={`共 ${term} 期`}>
            {Array.from({ length: term }, (_, i) => { const dt = new Date(d.getFullYear(), d.getMonth() + i + 1, 21); return <div className="friend" key={i}><span className="av">{i + 1}</span><div style={{ flex: 1 }}><b style={{ fontSize: 13 }}>第 {i + 1} 期</b><div style={{ fontSize: 11, color: '#999', marginTop: 3 }}>还款日 {dt.toLocaleDateString('zh-CN')} · 本金 ¥{(a / term).toFixed(2)}</div></div><b style={{ color: 'var(--red)' }}>¥{each}</b></div>; })}
          </Card>
          <MainBtn onClick={() => { ctx.confetti(); ctx.openSubView('settleSuccess'); }}>贷款提前结清</MainBtn>
        </>
      );
    }
    case 'settleSuccess':
      return (
        <>
          <div className="sub-hero" style={{ textAlign: 'center', padding: '34px 16px' }}><h3><Icon name="i-check" /> 模拟结清完成</h3><p>仅演示，不涉及真实借款或还款</p></div>
          <Card title="结清明细"><div className="fee-line"><span>剩余本金</span><b>¥{s.loanAmt.toLocaleString()}</b></div><div className="fee-line"><span>剩余利息</span><b>¥0.00</b></div><div className="fee-line hl"><span>模拟结清金额</span><b>¥{s.loanAmt.toLocaleString()}</b></div></Card>
          <MainBtn onClick={ctx.closeSub}>完成</MainBtn>
        </>
      );
    default:
      return <Hero title="禾集" sub="页面不存在" />;
  }
}

// ---------------------------------------------------------------- 子视图内部组件
function AftersaleApply({ctx,id}){
  const order=ctx.user?findExplicitOrder(ctx.orders,id):null;
  const items=order?.items||[];
  const [pid,setPid]=useState(()=>String(items[0]?.pid??'')),[type,setType]=useState('仅退款'),[reason,setReason]=useState('商品与描述不符'),[busy,setBusy]=useState(false);
  const active=useRef(true),inflight=useRef(false),draft=useRef(null);
  useEffect(()=>{active.current=true;return()=>{active.current=false;};},[]);
  if(!order||order.status!=='已完成')return <Hero title="申请售后" sub="仅本人已完成订单可申请售后"/>;
  const selected=pid||String(items[0]?.pid??'');
  const item=items.find(x=>String(x.pid)===selected),amount=aftersaleLineAmount(item);
  const submit=()=>ctx.requireLogin(async()=>{
    if(inflight.current){ctx.toast('正在提交，请勿重复操作');return;}
    if(!item||amount===null){ctx.toast('请选择有效商品');return;}
    const signature=[order.id,item.pid,type,reason].join('|');
    if(draft.current?.signature!==signature)draft.current={signature,application:{id:'AS-'+newOrderRequestId(),oid:order.id,pid:item.pid,name:item.name||'禾集好物',type,reason,amount,status:'处理中',created:new Date().toISOString()}};
    inflight.current=true;setBusy(true);const application=draft.current.application;
    try{
      const r=await ctx.confirmUserState(p=>addAftersale(p,application));
      if(!r||!active.current)return;
      if(!r.changed){ctx.toast('该商品已有处理中售后或本次申请已保存');ctx.openSubView('aftersale');return;}
      ctx.toast('演示售后申请已保存，商家后台可查看；未产生退款');ctx.openSubView('aftersale');
    }finally{inflight.current=false;if(active.current)setBusy(false);}
  });
  return <>
    <Hero title="申请售后" icon="i-rotate" sub={'订单 '+order.id+' · 演示记录，不触发真实退款'}/>
    <Card title="售后信息">
      <div className="form-row"><label>申请商品</label><select value={selected} disabled={busy} onChange={e=>setPid(e.target.value)}>{items.map(x=><option key={x.pid} value={String(x.pid)}>{x.name} · 共 {x.qty} 件</option>)}</select></div>
      <div className="form-row"><label>售后类型</label><select value={type} disabled={busy} onChange={e=>setType(e.target.value)}><option>仅退款</option><option>退货退款</option><option>换货</option></select></div>
      <div className="form-row"><label>申请原因</label><select value={reason} disabled={busy} onChange={e=>setReason(e.target.value)}><option>商品与描述不符</option><option>商品破损或变质</option><option>少发漏发</option><option>其他</option></select></div>
      <div className="form-row"><label>涉及商品金额</label><b style={{color:'var(--red)'}}>{amount===null?'暂不可用':'¥'+yuan(amount)}</b></div>
    </Card>
    <div style={{padding:'0 10px'}}><button className="btn-main" disabled={busy||amount===null} onClick={submit}>{busy?'提交中…':'提交演示售后申请'}</button></div>
  </>;
}
function DemoChatView({title,sample}) {
  const [msgs,setMsgs]=useState(()=>[{me:false,t:'演示示例：'+sample}]);
  const [text,setText]=useState('');
  const send=()=>{const msg=text.trim();if(!msg)return;setMsgs(m=>[...m,{me:true,t:msg},{me:false,t:'演示回复：本会话不会发送给真实对方。'}]);setText('');};
  return <><Hero title={title} sub="本地演示 · 不发送、不保存到账号"/>
    <div className="chat-detail">{msgs.map((m,i)=><div className={'bubble '+(m.me?'me':'them')} key={i}>{m.t}</div>)}</div>
    <div className="chat-bar"><input value={text} onChange={e=>setText(e.target.value)} placeholder="试用演示聊天" onKeyDown={e=>{if(e.key==='Enter')send()}}/><button onClick={send}>演示发送</button></div>
  </>;
}
function ServiceChatView({ctx}){
  const owner=ctx.user?.username;
  const msgs=serviceMessages(ctx.userState), unread=serviceUnread(ctx.userState);
  const signature=JSON.stringify(unread.map(m=>m.id));
  const [text,setText]=useState(''),[busy,setBusy]=useState(false),[readFailed,setReadFailed]=useState(false);
  const busyRef=useRef(null),draftRef=useRef(null),seenAttempt=useRef(''),ownerRef=useRef(owner);
  ownerRef.current=owner;
  useEffect(()=>()=>{ownerRef.current=null;busyRef.current=null;},[]);
  useEffect(()=>{setText('');setBusy(false);setReadFailed(false);busyRef.current=null;draftRef.current=null;seenAttempt.current='';},[owner]);
  function markRead(){
    if(!owner||!unread.length||seenAttempt.current===signature)return;
    seenAttempt.current=signature;
    const ids=unread.map(m=>m.id);
    ctx.confirmUserState(s=>markServiceRead(s,ids)).then(r=>{
      if(ownerRef.current===owner)setReadFailed(!r);
    });
  }
  useEffect(()=>{markRead();},[owner,signature]);
  const send=()=>ctx.requireLogin(async()=>{
    if(!owner)return;
    if(busyRef.current){ctx.toast('正在保存消息，请稍候');return;}
    const msg=text.trim();if(!msg){ctx.toast('请输入内容');return;}
    const draft=draftRef.current?.t===msg?draftRef.current:{id:newChatId('buyer'),role:'buyer',me:true,t:msg,ts:Date.now()};
    draftRef.current=draft;const attempt={};busyRef.current=attempt;setBusy(true);
    try{
      const r=await ctx.confirmUserState(s=>appendServiceMessage(s,draft));
      if(r&&ownerRef.current===owner&&busyRef.current===attempt){
        setText(v=>v.trim()===msg?'':v);draftRef.current=null;
        ctx.toast('留言已保存，等待商家回复');
      }
    }finally{if(busyRef.current===attempt){busyRef.current=null;setBusy(false);}}
  });
  return <>
    <Hero title="专属客服" sub="留言保存到账号 · 商家后台可查看并回复"/>
    <div className="chat-detail">
      {!msgs.length&&<div className="bubble them">您好！请留言说明订单、优惠或售后问题。不会模拟人工客服回复。</div>}
      {msgs.map((m,i)=>{
        const role=messageRole(m),label=role==='legacy'?'历史消息（发送方未确认）：':role==='demo'?'历史演示自动回复：':'';
        return <div key={m.id||i} className={'bubble '+(role==='buyer'?'me':'them')}>{label}{m.t}</div>;
      })}
      {readFailed&&unread.length>0&&<button className="btn-ghost" onClick={()=>{seenAttempt.current='';markRead()}}>未读标记失败，点击重试</button>}
    </div>
    <div className="chat-bar"><input value={text} onChange={e=>setText(e.target.value)} disabled={busy} placeholder="请输入问题…" onKeyDown={e=>{if(e.key==='Enter')send()}}/><button disabled={busy} onClick={send}>{busy?'保存中…':'发送'}</button></div>
  </>;
}

function TrainView({ ctx }) {
  const [from, setFrom] = useState('深圳');
  const [to, setTo] = useState('广州');
  const [date, setDate] = useState(today());
  const [rows, setRows] = useState([]);
  const query = () => {
    if (from === to) { ctx.toast('出发地与到达地不能相同'); return; }
    setRows([
      ['G6022', '08:00', '10:28', '¥79.5', from, to, date],
      ['D7554', '12:15', '15:02', '¥54.5', from, to, date],
      ['G6220', '17:40', '20:05', '¥74.5', from, to, date],
    ]);
  };
  return (
    <>
      <Hero title="火车票" icon="i-train" sub="出行购票 · 禾集特惠" />
      <Card title="查询车票">
        <div className="form-row"><label>出发地</label><select value={from} onChange={(e) => setFrom(e.target.value)}><option>深圳</option><option>广州</option><option>上海</option><option>北京</option></select></div>
        <div className="form-row"><label>到达地</label><select value={to} onChange={(e) => setTo(e.target.value)}><option>广州</option><option>长沙</option><option>北京</option><option>成都</option></select></div>
        <div className="form-row"><label>出发日期</label><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
        <button className="btn-main" onClick={query}>查询车票</button>
      </Card>
      {rows.length ? <Card title={`${from} 至 ${to} 车次`} extra="点击预订">
        {rows.map((x) => <div className="friend" key={x[0]} onClick={() => ctx.openSubView('trainBook', x)} style={{ cursor: 'pointer' }}><div style={{ flex: 1 }}><b>{x[0]}</b> <span style={{ color: '#888', fontSize: 11 }}>{x[1]} - {x[2]}</span></div><b style={{ color: 'var(--red)' }}>{x[3]}</b><span className="sv">预订</span></div>)}
      </Card> : null}
      <MainBtn onClick={() => ctx.openSubView('trainOrders')}>查看车票订单</MainBtn>
    </>
  );
}

// 发表评价：真实提交到后端 /api/review（需 oid + pid，后端校验本人已完成订单）
function WriteReview({ ctx, arg }) {
  const [stars, setStars] = useState(ctx.subState.stars);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const pending=useRef(false);
  const real = arg && arg.oid && arg.pid;
  const append = !!arg?.append;
  const nm = arg?.name || ctx.adGood?.nm || '禾集优选好物';
  const img = arg?.image ? (arg.image <= 19 ? 'images/' + arg.image + '.jpg' : '/photo/' + arg.image) : (ctx.adGood?.img || 'images/9.jpg');
  const submit = async () => {
    if(pending.current)return;
    const t = text.trim();
    if (!t) { ctx.toast(append ? '请先写下追评内容' : '请先写下评价内容'); return; }
    if (!real) { ctx.toast('请从「我的订单」进入评价'); return; }
    const owner=token(),key=ctx.subKey;
    if(!owner){ctx.requireLogin(()=>{});return;}
    pending.current=true;setBusy(true);
    const current=()=>token()===owner&&ctx.isCurrentSub(key);
    try {
      if(append)await api('review-append',{oid:arg.oid,pid:arg.pid,comment:t});
      else await api('review',{oid:arg.oid,pid:arg.pid,rating:stars,comment:t});
      if(token()!==owner)return;
      if(current()){
        ctx.toast(append?'追评发布成功！原评价保持不变':'评价发布成功！商家可在后台回复');
        ctx.confetti();ctx.closeSub();
      }
      await ctx.reloadOrders();
    }catch(e){if(current())ctx.toast(e.message);else if(ctx.isCurrentSub(key)&&!token())ctx.requireLogin(()=>{});}
    finally{pending.current=false;if(ctx.isCurrentSub(key))setBusy(false);}
  };
  return (
    <>
      <Hero title={append ? '追加评价' : '发表评价'} icon="i-star" sub={append ? '使用一段时间后的补充反馈' : '分享你的购物体验'} />
      <Card>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}><img src={img} style={{ width: 56, height: 56, borderRadius: 8, objectFit: 'cover' }} alt="" /><div style={{ flex: 1, fontSize: 13 }}>{nm}</div></div>
        {!append ? (
          <>
            <h4 style={{ marginTop: 14 }}>商品评分</h4>
            <div className="star-picker" id="revStars">{[1, 2, 3, 4, 5].map((i) => <span key={i} className={i <= stars ? 'on' : ''} onClick={() => setStars(i)} aria-label={i + ' 星'}><Icon name="i-star" /></span>)}</div>
          </>
        ) : <div className="sub-tip" style={{ margin: '10px 0 0' }}>追评在原评价之后展示，发布后不可修改。</div>}
        <textarea value={text} onChange={(e) => setText(e.target.value)} style={{ width: '100%', height: 90, border: '1px solid #eee', borderRadius: 10, padding: 10, fontSize: 13, outline: 0, resize: 'none', marginTop: 12 }} placeholder={append ? '补充使用感受，如新鲜度、复购意愿…' : '说说商品质量、物流和服务吧～'} />
      </Card>
      <MainBtn onClick={submit} disabled={busy}>{busy ? '提交中…' : (append ? '提交追评' : '提交评价')}</MainBtn>
      {real ? <div className="sub-tip">{append ? '追评将展示在原评价下方，商家可在后台查看。' : '评价将提交到禾集后台，商家可在「评价管理」中回复。'}</div> : null}
    </>
  );
}

function SearchView({ ctx }) {
  const [q, setQ] = useState('');
  const [results, setResults] = useState(null);
  const history = ctx.userState?.searchHistory || [];
  const doSearch = (kw) => {
    const v = (kw ?? q).trim();
    if (!v) { ctx.toast('请输入搜索词'); return; }
    const next = [v, ...history.filter((x) => x !== v)].slice(0, 8);
    ctx.patchUserState({ searchHistory: next });
    const rs = ctx.catalogGoods.filter((g) => `${g.name} ${g.category} ${g.origin}`.includes(v)).map(ctx.toGood);
    setResults(rs);
  };
  const hot = Array.from(new Set(ctx.catalogGoods.slice(0, 6).map((g) => g.name)));
  return (
    <>
      <Hero title="搜索" icon="i-search" sub="搜索产地好物 · 实时匹配后台商品" />
      <Card>
        <div className="form-row"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="输入商品名称，如 蓝莓、鸡蛋、脐橙" onKeyDown={(e) => { if (e.key === 'Enter') doSearch(); }} /><button className="btn-ghost" onClick={() => doSearch()}>搜索</button></div>
        <h4 style={{ marginTop: 14 }}>历史搜索 <small onClick={() => { ctx.patchUserState({ searchHistory: [] }); setResults(null); }} style={{ fontSize: 11, color: '#999', fontWeight: 400, cursor: 'pointer' }}>清空</small></h4>
        <div className="tag-his">{history.map((h) => <span key={h} onClick={() => { setQ(h); doSearch(h); }}>{h}</span>)}</div>
        <h4 style={{ marginTop: 14 }}>热门搜索 <Icon name="i-flame" /></h4>
        <div className="tag-his">{hot.map((h) => <span key={h} onClick={() => { setQ(h); doSearch(h); }}>{h}</span>)}</div>
      </Card>
      {results !== null ? <div style={{ padding: '0 10px 10px' }}>{results.length ? results.map((g) => <div className="friend" key={g.id} onClick={() => { ctx.closeSub(); ctx.openAd(g); }}><span className="av"><img src={g.img} style={{ width: 34, height: 34, borderRadius: '50%', objectFit: 'cover' }} alt="" /></span><div style={{ flex: 1 }}>{g.nm}</div><b style={{ color: 'var(--red)' }}>¥{g.pr}</b></div>) : <Empty text={`没有找到「${q}」，试试 蓝莓 / 鸡蛋 / 苹果`} />}</div> : null}
    </>
  );
}

function LoanAuditView({ctx}) {
  const key=ctx.subKey,replace=ctx.replaceSubView;
  useEffect(()=>{const timer=setTimeout(()=>replace(key,'loansuccess'),1600);return()=>clearTimeout(timer);},[key,replace]);
  return <div className="pay-loading"><div className="spinner"/><p>模拟审核中，请稍候…</p><div style={{fontSize:11,color:'#777',marginTop:6}}>演示流程，不核验个人身份或额度</div></div>;
}

function LoanView({ ctx }) {
  const opening=useRef(false);
  const s = ctx.subState;
  const set = (patch) => ctx.setSub({ ...s, ...patch });
  const a = s.loanAmt, term = s.loanTerm, rate = 0.0002, days = term * 30;
  const totalInterest = (a * rate * days).toFixed(2), each = ((a + Number(totalInterest)) / term).toFixed(2);
  return (
    <>
      <div className="loan-amt"><div className="lb">模拟额度（元）</div><div className="lv">50,000</div><div className="lh">日息低至 0.02% · 随借随还</div></div>
      <Card title="借款金额">
        <div style={{ textAlign: 'center', fontSize: 34, fontWeight: 900, color: 'var(--red)', fontVariantNumeric: 'tabular-nums' }}>¥ {a.toLocaleString()}</div>
        <input className="loan-slider" type="range" min="1000" max="50000" step="1000" value={a} onChange={(e) => set({ loanAmt: Number(e.target.value) })} />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#aaa' }}><span>¥1,000</span><span>¥50,000</span></div>
        <div className="quick-amt" style={{ marginTop: 10 }}>{[5000, 10000, 20000, 50000].map((v) => <button key={v} className={v === a ? 'on' : ''} onClick={() => set({ loanAmt: v })}>{v >= 10000 ? v / 10000 + '万' : v}</button>)}</div>
      </Card>
      <Card title="借款期限"><div className="term-grid">{[3, 6, 12].map((t) => <div key={t} className={'term-btn ' + (t === term ? 'on' : '')} onClick={() => set({ loanTerm: t })}><b>{t} 期</b><small>{t === 3 ? '短期周转' : t === 6 ? '推荐' : '低月供'}</small></div>)}</div></Card>
      <Card title="费用明细">
        <div className="fee-line"><span>借款本金</span><b>¥{a.toLocaleString()}</b></div>
        <div className="fee-line"><span>日利率</span><b>0.02%</b></div>
        <div className="fee-line"><span>预估总利息</span><b>¥{totalInterest}</b></div>
        <div className="fee-line hl"><span>每期应还 ≈</span><b>¥{each}</b></div>
        <div className={'agree ' + (s.loanAgree ? 'on' : '')} onClick={() => set({ loanAgree: !s.loanAgree })}><span className="cb">{s.loanAgree ? <Icon name="i-check" /> : ''}</span><span>我了解这是演示流程，不产生实际借款或授权</span></div>
        <button className="btn-main" onClick={() => { if(opening.current)return; if (!s.loanAgree) { ctx.toast('请先确认这是借款演示'); return; } opening.current=true;ctx.openSubView('loanaudit'); }}>模拟借款 ¥{a.toLocaleString()}</button>
        <div style={{ textAlign: 'center', fontSize: 10, color: '#aaa', marginTop: 10 }}>理性借贷 · 按时还款 · 演示页面，不涉及真实借贷</div>
      </Card>
    </>
  );
}

// ---------------------------------------------------------------- 好友体系（通讯录 / 动态 / 互动红包 / 群排行，状态持久化）
const FRIENDS = ['阿真', '小满', '陈叔', '林姨', '大鹏', '糖糖'];
const KNOWN_SHOPS = ['禾集官方旗舰店', '鲜果直供', '禾集家纺', '云南味道'];

function Contacts({ ctx }) {
  const u = ctx.userState || {};
  const allowed = u.settings?.['通讯录'];
  const sent = u.redSent || [];
  if (!allowed) {
    return (
      <>
        <Hero title="通讯录" icon="i-user" sub="开启权限后可查看禾集好友" />
        <Card title="通讯录权限">
          <div style={{ fontSize: 12, color: '#666', lineHeight: 1.9 }}>开启「通讯录」权限后，可查看同样使用禾集的好友，向 TA 发送互动红包，并在「好友动态」中围观红包战报。</div>
          <MainBtn onClick={() => ctx.openSubView('privacy')}>去隐私设置开启</MainBtn>
        </Card>
        <Card title="不想开启？"><div style={{ fontSize: 12, color: '#666', lineHeight: 1.9 }}>通讯录权限随时可在「隐私设置」中关闭；好友互动均为本机演示数据，不会读取真实联系人。</div></Card>
      </>
    );
  }
  return (
    <>
      <Hero title="通讯录" icon="i-user" sub={`${FRIENDS.length} 位好友也在用禾集`} />
      <Card title="我的好友">
        {FRIENDS.map((n) => {
          const count = sent.filter((x) => x.name === n).length;
          return (
            <div className="friend" key={n}>
              <span className="av">{n[0]}</span>
              <div style={{ flex: 1 }}><b style={{ fontSize: 13 }}>{n}</b><div style={{ fontSize: 11, color: '#999', marginTop: 3 }}>{count ? `已发 ${count} 个互动红包` : '还没有互动，发个红包打个招呼'}</div></div>
              <button className="btn-ghost" onClick={() => {
                ctx.patchUserState((p) => ({ redSent: [{ name: n, cents: 66, ts: Date.now() }, ...(p.redSent || [])] }));
                ctx.toast(`已向 ${n} 发送互动红包，TA 领取后你俩都会上红包战报`);
              }}>发红包</button>
            </div>
          );
        })}
      </Card>
      <MainBtn onClick={() => ctx.openSubView('moments')}>围观好友动态与红包战报</MainBtn>
      <MainBtn onClick={() => ctx.openSubView('invite')}>邀请好友得红包</MainBtn>
    </>
  );
}

function Moments({ ctx }) {
  const u = ctx.userState || {};
  const claimed = u.redpackets || [];
  const isClaimed = (id) => claimed.some((x) => x.id === id);
  const feed = [
    { id: 'rp1', n: '小满', act: '发了一个互动红包', rp: true, t: '12:30' },
    { id: 'rp2', n: '大鹏', act: '发了一个互动红包', rp: true, t: '11:08' },
    { id: 'd1', n: '陈叔', act: '下单了「云南高山蓝莓」', goods: true, t: '昨天' },
    { id: 'rp3', n: '林姨', act: '发了一个互动红包', rp: true, t: '昨天' },
    { id: 'd2', n: '阿真', act: '砍价成功，免费拿走一箱脐橙', t: '前天' },
    { id: 'd3', n: '糖糖', act: '连续签到 14 天，钱包提现 ¥551', t: '3 天前' },
  ];
  const claim = (item) => {
    const cents = { rp1: 188, rp2: 66, rp3: 888 }[item.id] || 66;
    ctx.patchUserState((p) => ({ redpackets: [...(p.redpackets || []), { id: item.id, name: item.n, cents, ts: Date.now() }], wallet: (p.wallet || 0) + cents }));
    ctx.toast(`拆到 ${item.n} 的红包 ¥${(cents / 100).toFixed(2)}，已存入禾集钱包`);
  };
  const blueberry = ctx.catalogGoods.find((g) => String(g.name).includes('蓝莓'));
  const myCents = claimed.reduce((s, x) => s + x.cents, 0);
  const rank = [
    { n: '林姨', cents: 1288 }, { n: '大鹏', cents: 966 }, { n: '小满', cents: 640 },
    { n: '陈叔', cents: 420 }, { n: '糖糖', cents: 260 }, { n: '阿真', cents: 120 },
    { n: ctx.user?.username || '我', cents: myCents, me: true },
  ].sort((a, b) => b.cents - a.cents);
  return (
    <>
      <Hero title="好友动态" icon="i-moments" sub="好友互动 · 红包战报 · 群排行" />
      <Card title="好友动态">
        {feed.map((it) => (
          <div className="friend" key={it.id}>
            <span className="av">{it.n[0]}</span>
            <div style={{ flex: 1 }}>
              <b style={{ fontSize: 13 }}>{it.n}</b>
              <div style={{ fontSize: 12, color: '#555', marginTop: 3 }}>{it.act}</div>
              {it.rp ? (
                isClaimed(it.id)
                  ? <div style={{ fontSize: 11, color: 'var(--gold)', marginTop: 4 }}>已拆红包 ¥{((claimed.find((x) => x.id === it.id) || {}).cents / 100).toFixed(2)}</div>
                  : <button className="btn-ghost" style={{ marginTop: 6 }} onClick={() => claim(it)}><Icon name="i-coupon" /> 拆红包</button>
              ) : null}
            </div>
            <small style={{ color: '#bbb', fontSize: 11 }}>{it.t}</small>
          </div>
        ))}
      </Card>
      <Card title="群排行 · 红包战报" extra="按实领金额">
        {rank.map((r, i) => (
          <div className={'setting-row' + (r.me ? ' rank-me' : '')} key={r.n + i}>
            <span className="rank-no">{i + 1}</span>{r.n}
            <span className="sv">¥{(r.cents / 100).toFixed(2)} </span>
          </div>
        ))}
        <div className="sub-tip">我的实领金额来自上方红包，邀请更多好友可提升排名。</div>
      </Card>
      <MainBtn onClick={() => ctx.openSubView('contacts')}>去通讯录发红包</MainBtn>
    </>
  );
}

// ---------------------------------------------------------------- 店铺首页（店铺信息 + 关注 + 全部商品）
function ShopHome({ ctx, arg }) {
  const shop = ctx.merchantState?.shop || {};
  const nm = arg || shop.name || '禾集优选 · 旗舰店';
  const u = ctx.userState || {};
  const followed = (u.shopFollows || KNOWN_SHOPS).includes(nm);
  const goods = ctx.catalogGoods.map(ctx.toGood);
  return (
    <>
      <div className="host-head">
        <span className="host-av">{nm[0]}</span>
        <div className="hi">
          <b>{nm}</b>
          <small>{shop.category || '生鲜果蔬'} · 禾集认证店铺</small>
          <span className="fans">综合评分 4.9 · {goods.length} 件在售好物</span>
        </div>
        <button className={'host-follow' + (followed ? ' on' : '')} onClick={() => {
          ctx.patchUserState((p) => ({
            shopFollows: followed ? (p.shopFollows || KNOWN_SHOPS).filter((x) => x !== nm) : [...(p.shopFollows || []), nm],
          }));
          ctx.toast(followed ? '已取消关注' : '关注成功，上新与开播会提醒你');
        }}>{followed ? '已关注' : '+ 关注'}</button>
      </div>
      <Card title="店铺信息">
        <div className="setting-row">发货地址 <span className="sv">{shop.address || '云南省昆明市呈贡区'} </span></div>
        <div className="setting-row">退货地址 <span className="sv">{shop.returnAddress || '同发货地址'} </span></div>
        <div className="setting-row">客服电话 <span className="sv">{shop.phone || '0871-8888 6688'} </span></div>
        <div className="setting-row">发货时效 <span className="sv">{shop.autoConfirm || '发货后 10 天'}自动确认收货 </span></div>
      </Card>
      <Card title="店铺优惠"><div className="setting-row" onClick={() => ctx.openSubView('couponcenter')}>领券中心 <span className="sv">满减券天天领 </span></div></Card>
      <Card title="全部商品" extra={`${goods.length} 件`}>
        <div className="feed">{goods.length ? goods.map((g, i) => <GoodCard key={g.id} g={g} idx={i} ctx={ctx} />) : <Empty text="暂无在售商品" />}</div>
      </Card>
    </>
  );
}

// ---------------------------------------------------------------- 扫一扫（权限申请 + 演示识别，零真实相机调用）
function ScanView({ ctx }) {
  const [granted, setGranted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [hit, setHit] = useState(null);
  if (!granted) {
    return (
      <>
        <Hero title="扫一扫" icon="i-camera" sub="识别商品码，直达好物" />
        <Card title="相机权限申请">
          <div style={{ fontSize: 12, color: '#666', lineHeight: 1.9 }}>禾集请求使用相机进行扫码识别，仅用于识别商品二维码。当前为课程设计演示环境，不会真实调用相机；点击「允许」后进入演示识别流程。</div>
          <MainBtn onClick={() => setGranted(true)}>允许（演示）</MainBtn>
        </Card>
      </>
    );
  }
  const goods = ctx.catalogGoods.map(ctx.toGood);
  const scan = () => {
    setBusy(true); setHit(null);
    setTimeout(() => {
      setHit(goods[Math.floor(Math.random() * Math.max(1, goods.length))] || null);
      setBusy(false);
    }, 900);
  };
  return (
    <>
      <Hero title="扫一扫" icon="i-camera" sub="对准商品二维码即可识别" />
      <Card>
        <div className="scan-box" id="scanBox">
          <i className="scan-line" />
          <div className="scan-tip">{busy ? '识别中…' : '将二维码放入框内'}</div>
        </div>
        <MainBtn onClick={scan}>{busy ? '识别中…' : '演示识别一个商品'}</MainBtn>
      </Card>
      {hit ? (
        <Card title="识别结果">
          <div className="grp-card" onClick={() => ctx.openAd(hit, 'scan')}>
            <img src={hit.img} alt="" />
            <div className="gi"><b>{hit.nm}</b><p>{hit.tags?.join(' · ')}</p><div className="gp">¥{hit.pr}</div></div>
            <span className="btn-ghost">去逛逛</span>
          </div>
          <div className="sub-tip">点击商品卡先看广告，真关闭后进入商品详情。</div>
        </Card>
      ) : null}
    </>
  );
}

// ---------------------------------------------------------------- 题材种子库（短视频场景组合一览）
function SeedsView({ ctx }) {
  return (
    <>
      <Hero title="题材种子库" icon="i-video" sub={`${SUBJECTS.length} 主体 / ${ACTIONS.length} 动作 / ${BACKGROUNDS.length} 背景，共 ${SEED_COUNT} 种组合`} />
      <Card title={`主体 · ${SUBJECTS.length} 种`}>
        <div className="seed-chips">{SUBJECTS.map((x) => <span className="seed-chip" key={x.key}>{x.name}</span>)}</div>
      </Card>
      <Card title={`动作 · ${ACTIONS.length} 种`}>
        <div className="seed-chips">{ACTIONS.map((x) => <span className="seed-chip" key={x.key}>{x.name}</span>)}</div>
      </Card>
      <Card title={`背景 · ${BACKGROUNDS.length} 种`}>
        <div className="seed-chips">{BACKGROUNDS.map((x) => <span className="seed-chip" key={x.key}>{x.name}</span>)}</div>
      </Card>
      <Card title="组合规则">
        <div style={{ fontSize: 12, color: '#666', lineHeight: 1.9 }}>
          每条短视频由 seed 哈希唯一确定「主体、动作、背景」三元组，推荐流相邻视频不撞图；关注流作者名固定，同一作者画面始终一致。种子库共 {SEED_COUNT.toLocaleString()} 种场景，全部由程序化 SVG 实时绘制。
        </div>
      </Card>
      <MainBtn onClick={() => ctx.closeSub()}>返回视频</MainBtn>
    </>
  );
}
