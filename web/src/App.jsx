import React, { useState, useEffect, useLayoutEffect, useCallback, useMemo, useRef, lazy, Suspense } from 'react';
import Icon from './Icon.jsx';
import Lucide from './Lucide.jsx';
import AdOverlay from './AdOverlay.jsx';
import AnimationView from './AnimationView.jsx';
import {animations, animationForSeed} from './animationCatalog.js';
import {clampFeedIndex,feedCounter,acceptsFeedScroll,reconcileFeedClamp} from './feedLifecycle.js';
import {buildRecommendationSeeds,knowledgeVideos,knowledgeForSeed,knowledgeMeta,knowledgeFollowSeeds} from './knowledgeCatalog.js';
const KnowledgeVideo=lazy(()=>import('./KnowledgeVideo.jsx'));
// 首屏瘦身：街机（~1400 行引擎）与二级页集合（~1400 行）按需懒加载，
 // 不进首屏包；GoodCard 已拆到独立文件保持首屏同步可用。
const GameArcade = lazy(() => import('./GameArcade.jsx'));
const SubView = lazy(() => import('./SubViews.jsx'));
import { GoodCard } from './GoodCard.jsx';
import ChatHub from './ChatHub.jsx';
import SignIn from './SignIn.jsx';
import { localDate, cash, walletTotal } from './sign-in.js';
// reference-layout.css 由 main.jsx 在 styles.css 之后统一导入（此处不再重复导入）。
const SvgScene = lazy(() => import('./SvgScenes.jsx'));
import { genVideoMeta, userSeeds } from './videoMeta.js';
import { api, token, setToken } from './api.js';
import { createPersonalQueue, PERSONAL_CANCELLED, cartDeltaSteps } from './personalQueue.js';
import {applyUserPatch,persistUserPatch,STALE_USER_STATE} from './userStateMutation.js';
import {serviceUnread,addCouponToState,findExplicitOrder,newChatId} from './chatState.js';
import {newOrderRequestId,transitionOrderSafely} from './orderFlow.js';
import {footprintsOf,recordFootprint,clearBrowsingPatch,categoryGoods,categoryModeTitle,addressMutation} from './profileFlow.js';
import {validateAuth,validatePasswordChange,exactProduct} from './authFlow.js';
import {createSubScrollMemory,selectHomeCategory} from './navigationState.js';
import {createDialogFocusManager} from './dialogFocus.js';
import { COMMENTS, LIVES, CHATS, SUB_TITLES } from './data.js';

const yuan = (n) => (Number(n) / 100).toFixed(2);
const seedComments=seed=>knowledgeForSeed(seed)?[]:(COMMENTS[seed % COMMENTS.length]||[]);

// 二级页瞬态（不持久化）
const INITIAL_SUB = {
  rechargeAmt: 100, orderFilter: '全部', couponFilter: '可用', stars: 5,
  payAmt: 95, payTitle: '话费充值', payOrder: '', payMethod: '微信支付', payFrom: 'recharge',
  loanAmt: 20000, loanTerm: 6, loanAgree: false, bookTrain: null,
};

// 顾客持久化状态（后端 app_state，按 user:<username> 隔离）
const DEFAULT_USER_STATE = {
  settings: { 通知消息: true, 支付振动: true, 夜间模式: false, 个性化推荐: true, 通讯录: false },
  searchHistory: [], follows: [], shopFollows: [],
  coupons: [], claimedCoupons: [],
  signedDate: '', signDays: 0, signCash: 0, signReward: 0, monthCard: null,
  invites: [], inviteCode: 'HJ2026MI',
  bargain: { off: 0, done: false },
  wallet: 0, footprints: [],
  aftersales: [], urges: {}, videoComments: {}, chats: {}, serviceReadIds: [],
  trainOrders: [], shares: [], reviews: [],
};

// 商家持久化状态（后端 app_state，scope=merchant；与顾客端共享）
const DEFAULT_MERCHANT_STATE = {
  shop: {
    name: '禾集优选 · 旗舰店', category: '生鲜果蔬',
    address: '云南省昆明市呈贡区', returnAddress: '同发货地址',
    phone: '0871-8888 6688', autoConfirm: '发货后 10 天',
  },
  coupons: [
    { nm: '新人立减券', amt: 5, cond: '无门槛 · 全场可用', got: 2314, total: 5000, on: true },
    { nm: '满 59 减 10', amt: 10, cond: '满 59 元可用 · 水果类', got: 1180, total: 3000, on: true },
    { nm: '满 99 减 20', amt: 20, cond: '满 99 元可用 · 全场', got: 642, total: 2000, on: true },
    { nm: '月卡专享券', amt: 8, cond: '月卡用户专享 · 每月 1 张', got: 3520, total: 8000, on: false },
  ],
  seckills: [], groups: [], withdraws: [],
};

// 分类横向分页：仿参考截图的图标网格 + 排行榜/品质优选 + 双列商品，全部点击都有真实后续页
function HomeChannelPane({ cat, ctx, realGoods }) {
  const list=categoryGoods(realGoods,cat);
  const iconGoods=list.slice(0,10);
  const ranked=categoryGoods(realGoods,cat,'price'), stocked=categoryGoods(realGoods,cat,'stock');
  const priceParts = (p) => {
    const s = String(p);
    return [<small key="y">¥</small>, s.split('.')[0], s.includes('.') ? <span className="f" key="f">.{s.split('.')[1]}</span> : null];
  };
  return (
    <div className="chan-pane" data-cat={cat}>
      <div className="chan-icons">
        {iconGoods.map((g) => (
          <button key={g.id} onClick={() => ctx.openAd(g)} aria-label={g.nm}>
            <img src={g.img} alt="" />
            <span>{g.nm.slice(0, 5)}</span>
          </button>
        ))}
      </div>
      <div className="chan-cards">
        <div className="chan-card" onClick={() => ctx.openSubView('channel',{cat,mode:'price'})}>
          <div className="cc-t"><b>价格排行</b><small>低价优先</small></div>
          <div className="cc-imgs">{ranked.slice(0, 2).map((g) => <img key={g.id} src={g.img} alt="" />)}</div>
        </div>
        <div className="chan-card" onClick={() => ctx.openSubView('channel',{cat,mode:'stock'})}>
          <div className="cc-t"><b>库存优先</b><small>按库存数量</small></div>
          <div className="cc-imgs">{stocked.slice(0, 2).map((g) => <img key={g.id} src={g.img} alt="" />)}</div>
        </div>
      </div>
      <div className="chan-grid">
        {list.length ? list.map(g => (
          <div className="chan-good" key={g.id} onClick={() => ctx.openAd(g)}>
            <img src={g.img} alt={g.nm} />
            <div className="nm">{g.nm}</div>
            <div className="badges">
              <span className={g.stock>0?'hot':'lim'}>{g.stock>0?'有货':'暂缺'}</span>
            </div>
            <div className="pr">{priceParts(g.pr)}</div>
            <div className="meta">实际现价 · 库存 {g.stock} 件</div>
          </div>
        )) : <div className="chan-empty">该分类暂无在售好物，去「推荐」逛逛吧</div>}
      </div>
    </div>
  );
}

// Suspense commits this scroll body only after the actual lazy page is ready.
function SubScrollBody({entryKey,memory,children}) {
  const body=useRef(null);
  useLayoutEffect(()=>{memory.restore(entryKey,body.current);},[entryKey,memory]);
  return <div className="sub-scroll" id="subBody" ref={body}
    onScroll={e=>memory.save(entryKey,e.currentTarget)}>{children}</div>;
}

export default function App() {
  const [tab, setTab] = useState('video');
  const [subStack, setSubStack] = useState([]);
  const sub = subStack.at(-1) || null;
  const subSeq = useRef(0);
  const subScrollMemory=useRef(null);
  if(!subScrollMemory.current)subScrollMemory.current=createSubScrollMemory();
  const currentSubRef = useRef(null);
  currentSubRef.current = sub;
  const [bootActive,setBootActive]=useState(() => Boolean(document.getElementById('heji-startup')));
  const [reviveOpen,setReviveOpen]=useState(false);
  const [catalogError,setCatalogError]=useState('');
  const [subState, setSubState] = useState(INITIAL_SUB);
  const [ad, setAd] = useState({ good: null, phase: 'none' });
  // 街机广告轮换：奇数次弹普通广告，偶数次弹街机广告，四种游戏轮换出场
  const adSeqRef = useRef(0);
  const GAME_KEYS = ['snake', 'pac', 'tetris', 'match'];
  const [toastMsg, setToastMsg] = useState('');
  const [user, setUser] = useState(null);
  const [catalog, setCatalog] = useState({ categories: [], goods: [], images: {} });
  const [personal, setPersonal] = useState(null);
  const personalRef = useRef(null);
  const [orders, setOrders] = useState([]);
  const ordersRef=useRef([]),ordersQueueRef=useRef(null),orderBusyRef=useRef(new Map());
  if(!ordersQueueRef.current)ordersQueueRef.current=createPersonalQueue(token);
  const [orderBusy,setOrderBusy]=useState({});
  const payOpeningRef=useRef(false);
  const [profile, setProfile] = useState(null);
  const profileQueueRef=useRef(null),addressBusyRef=useRef(new Map());
  if(!profileQueueRef.current)profileQueueRef.current=createPersonalQueue(token);
  const [addressBusy,setAddressBusy]=useState({});
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authBusy,setAuthBusy]=useState(false),[authError,setAuthError]=useState('');
  const authPendingRef=useRef(null),passwordPendingRef=useRef(null);
  const [passwordBusy,setPasswordBusy]=useState(false);
  const [liveRoom, setLiveRoom] = useState(-1);
  const [liveBaseDepth,setLiveBaseDepth]=useState(0);
  const roomSubVisible=!!sub&&(liveRoom<0||subStack.length>liveBaseDepth);
  const [signOpen, setSignOpen] = useState(false);
  const [signBusy, setSignBusy] = useState(false);
  const [userReady, setUserReady] = useState(false);
  const [signDate, setSignDate] = useState(localDate);
  const signBusyRef = useRef(false);
  const signShownRef = useRef(new Set());
  const resumeSignRef = useRef(false);
  const closeSign = useCallback(() => setSignOpen(false), []);
  const [commentFor, setCommentFor] = useState(-1);
  const commentTrigger=useRef(null),commentDialog=useRef(null),authDialog=useRef(null),dialogFocus=useRef(null),commentComposing=useRef(false);
  if(!dialogFocus.current)dialogFocus.current=createDialogFocusManager(document);
  useLayoutEffect(()=>{
    dialogFocus.current.update({commentRoot:commentDialog.current,authRoot:authDialog.current,commentTrigger:commentTrigger.current,blocked:bootActive||ad.phase!=='none'||(signOpen&&!authOpen)});
  },[commentFor,authOpen,authMode,signOpen,ad.phase,bootActive]);
  useLayoutEffect(()=>()=>dialogFocus.current.dispose(),[]);
  const commentPendingRef=useRef(null),commentDraftRef=useRef(null);
  const [commentBusy,setCommentBusy]=useState(false);
  useEffect(()=>{commentPendingRef.current=null;commentDraftRef.current=null;commentComposing.current=false;setCommentBusy(false);},[commentFor]);
  const [countdown, setCountdown] = useState(2 * 3600 + 15 * 60 + 48);
  const [homeCat, setHomeCat] = useState('推荐');
  const changeHomeCat=useCallback(next=>selectHomeCategory(homeCat,next,setHomeCat,()=>window.scrollTo(0,0)),[homeCat]);
  // 推荐流使用审核过的真实代码短片；三支品牌动画保留，不再无限生成未知 SVG。
  const videoList=useMemo(()=>buildRecommendationSeeds(knowledgeVideos,animations),[]);
  const [videoIdx, setVideoIdx] = useState(0);
  const appendWatermark=useRef('');
  // 视频页顶部 tab：推荐流 / 关注流（关注流由 follows 驱动）
  const [vTab, setVTab] = useState('rec');
  const feedElement=useRef(null),latestFeedEpoch=useRef(0),feedClampPending=useRef(null);
  const [feedEpoch,setFeedEpoch]=useState(0);
  const switchVideoTab=useCallback(next=>{
    // Remount the container at native scrollTop=0 without CSS smooth scrolling.
    // Invalidate queued old scroll events before the render can commit.
    const nextEpoch=++latestFeedEpoch.current;appendWatermark.current='';feedClampPending.current=null;
    setFeedEpoch(nextEpoch);setVTab(next);setVideoIdx(0);
  },[]);
  const [followPage, setFollowPage] = useState(1);
  // 直播间讲解贴片：可删除，删一个上一个新的，删完消失
  const [livePins, setLivePins] = useState([]);
  // 关注关系由 userState.follows 持久化，直播间/视频作者/主页共享
  // 点赞：视频点赞（可取消，计数变化）+ 直播间点赞（无上限，连点累计）
  const [likedVideos, setLikedVideos] = useState({});
  // 点赞状态镜像：避免高频连点时闭包读到过期值（双击会连派发两次 click）
  const likedRef = React.useRef({});
  const videoSwipeRef = useRef(null);
  const [liveLikes, setLiveLikes] = useState(0);
  // 足迹：最近浏览的商品（本地记录，最新在前，去重，最多 20 条）
  // Do not read or migrate legacy unscoped heji_footprints: its owner is unknown.
  const [guestNight,setGuestNight]=useState(()=>{try{return localStorage.getItem('heji_guest_night')==='1';}catch{return false;}});
  const guestNightRef=useRef(guestNight);guestNightRef.current=guestNight;
  const settingsBusyRef=useRef(new Map());
  const [settingsBusy,setSettingsBusy]=useState({});
  // 持久化状态：顾客 user:<username> + 商家 merchant（后端 app_state）
  const [userState, setUserState] = useState(DEFAULT_USER_STATE);
  const [merchantState, setMerchantState] = useState(DEFAULT_MERCHANT_STATE);
  const userStateRef = useRef(DEFAULT_USER_STATE);
  const stateVerRef = useRef({ own: 0, merchant: 0 });
  const stateQueueRef = useRef(Promise.resolve());
  const stateGenerationRef=useRef(0), pendingStateRef=useRef([]), committedStateRef=useRef(DEFAULT_USER_STATE);
  const userLoadSeq = useRef(0);
  const authSeq = useRef(0);
  const personalQueueRef = useRef(null);
  if (!personalQueueRef.current) personalQueueRef.current = createPersonalQueue(token);
  const checkoutIntent = useRef(null);

  const toastTimer = React.useRef(null);
  const toast = useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(''), 1800);
  }, []);

  const commitPersonal = useCallback((snapshot) => {
    personalRef.current = snapshot;
    setPersonal(snapshot);
  }, []);

  const commitOrders=useCallback(snapshot=>{ordersRef.current=snapshot;setOrders(snapshot);},[]);

  // Invalidate queued work before changing account identity. A request already
  // accepted by the old server may still finish, but cannot publish to this UI.
  const resetCustomerData = useCallback((ready = true) => {
    personalQueueRef.current.invalidate();
    userLoadSeq.current += 1;
    setUser(null); commitPersonal(null);commitOrders([]);setProfile(null);
    ordersQueueRef.current.invalidate();orderBusyRef.current.clear();setOrderBusy({});payOpeningRef.current=false;
    profileQueueRef.current.invalidate();addressBusyRef.current.clear();setAddressBusy({});settingsBusyRef.current.clear();setSettingsBusy({});
    userStateRef.current = DEFAULT_USER_STATE;
    setUserState(DEFAULT_USER_STATE);
    stateVerRef.current.own = 0;
    stateQueueRef.current = Promise.resolve();
    stateGenerationRef.current++;pendingStateRef.current=[];committedStateRef.current=DEFAULT_USER_STATE;
    signBusyRef.current = false;
    setSignBusy(false);
    checkoutIntent.current = null;
    paymentBusy.current = null;
    setSubState(s => ({...s,pendingOrder:null,payResult:null}));
    passwordPendingRef.current=null;setPasswordBusy(false);
    commentPendingRef.current=null;commentDraftRef.current=null;setCommentBusy(false);
    setUserReady(ready);
  }, [commitPersonal,commitOrders]);

  const handleExpiredPersonal = useCallback((lease) => {
    if (!lease?.expired()) return false;
    resetCustomerData(true);
    setAuthOpen(true);
    toast('登录已失效，请重新登录');
    return true;
  }, [resetCustomerData, toast]);

  const confetti = useCallback(() => {
    const cs = ['#e02e24', '#ffcf3d', '#ff6a00', '#7b5cff', '#ff4d6d'];
    for (let i = 0; i < 40; i++) {
      const c = document.createElement('div');
      c.className = 'confetti';
      c.style.left = Math.random() * 100 + 'vw';
      c.style.background = cs[i % cs.length];
      c.style.animationDuration = (1.6 + Math.random() * 1.4) + 's';
      c.style.animationDelay = (Math.random() * .4) + 's';
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 3200);
    }
  }, []);
  const coins = useCallback(() => {
    for (let i = 0; i < 24; i++) {
      const c = document.createElement('div');
      c.className = 'coin';
      c.textContent = '¥';
      c.style.left = Math.random() * 100 + 'vw';
      c.style.animationDuration = (1.8 + Math.random() * 1.5) + 's';
      c.style.animationDelay = (Math.random() * .5) + 's';
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 3600);
    }
  }, []);

  // 倒计时
  useEffect(() => {
    const t = setInterval(() => setCountdown((c) => c > 0 ? c - 1 : 0), 1000);
    return () => clearInterval(t);
  }, []);

  // 加载目录（匿名可读）
  const loadCatalog = useCallback(async () => {
    try {
      const d = await api('catalog');
      setCatalog(d); setCatalogError('');
    } catch (e) {
      setCatalogError('商品目录加载失败，请重试'); toast(e.message);
    }
  }, [toast]);

  // 商家公开状态（券模板、秒杀报名、店铺设置等，匿名可读）
  const loadMerchantState = useCallback(async () => {
    try {
      const r = await api('state-get', { scope: 'merchant' });
      stateVerRef.current.merchant = r.version;
      setMerchantState({ ...DEFAULT_MERCHANT_STATE, ...(r.data || {}) });
    } catch {}
  }, []);

  const publishUserSnapshot=useCallback((snapshot,version)=>{
    committedStateRef.current=snapshot;stateVerRef.current.own=version;
    let visible=snapshot;
    for(const op of pendingStateRef.current){
      if(op.optimistic&&op.generation===stateGenerationRef.current&&op.owner===token()){
        try{visible=applyUserPatch(visible,op.patch).data;}catch{}
      }
    }
    userStateRef.current=visible;setUserState(visible);
  },[]);

  // 加载登录态数据与个人持久化状态
  const loadUserData = useCallback(async () => {
    const owner = token();
    if (!owner) { resetCustomerData(true); return; }
    const seq = ++userLoadSeq.current;
    try {
      // A focus/startup refresh shares the exact same full cart/favorite
      // snapshot as mutation RPCs and must join their FIFO.
      const lease = await personalQueueRef.current.enqueue(async current => {
        if (seq !== userLoadSeq.current) return null;
        try {
          const p = await api('personal');
          if (!current.valid() || seq !== userLoadSeq.current) return null;
          setUser({ username: p.username }); commitPersonal(p);
          return current;
        } catch (e) {
          if (handleExpiredPersonal(current)) return null;
          throw e;
        }
      });
      if (!lease || lease === PERSONAL_CANCELLED || !lease.valid() || seq !== userLoadSeq.current) return;
      const stateRead=stateQueueRef.current.then(async()=>{
        if(!lease.valid()||seq!==userLoadSeq.current)return;
        const st=await api('state-get',{});
        if(lease.valid()&&seq===userLoadSeq.current)publishUserSnapshot({...DEFAULT_USER_STATE,...(st.data||{})},st.version);
      });
      stateQueueRef.current=stateRead.catch(()=>{});
      const ordersRead=ordersQueueRef.current.enqueue(async orderLease=>{
        if(!orderLease.valid()||seq!==userLoadSeq.current)return;
        const o=await api('orders');
        if(orderLease.valid()&&seq===userLoadSeq.current)commitOrders(o);
      });
      const profileRead=profileQueueRef.current.enqueue(async profileLease=>{
        if(!profileLease.valid()||seq!==userLoadSeq.current)return;
        const pf=await api('profile');
        if(profileLease.valid()&&seq===userLoadSeq.current)setProfile(pf);
      });
      await Promise.all([profileRead,stateRead,ordersRead]);
    } catch (e) {
      if (seq !== userLoadSeq.current) return;
      if (!token()) { resetCustomerData(true); setAuthOpen(true); toast('登录已失效，请重新登录'); }
      else if (token() === owner) toast('账号数据暂未同步，请重试');
    } finally {
      if (seq === userLoadSeq.current) setUserReady(true);
    }
  }, [resetCustomerData, commitPersonal, handleExpiredPersonal, toast,publishUserSnapshot,commitOrders]);

  useEffect(() => { Promise.allSettled([loadCatalog(), loadUserData(), loadMerchantState()]).then(()=>window.__hejiStartup?.ready()); }, [loadCatalog, loadUserData, loadMerchantState]);
  useEffect(()=>{const done=()=>setBootActive(false);window.addEventListener('heji:bootdone',done);if(!document.getElementById('heji-startup')) done();return()=>window.removeEventListener('heji:bootdone',done)},[]);

  useEffect(() => {
    const update = () => setSignDate(localDate());
    const timer = setInterval(update, 60000);
    window.addEventListener('focus', update);
    return () => { clearInterval(timer); window.removeEventListener('focus', update); };
  }, []);

  // 重新获得焦点时刷新账号数据与商家状态：
  // 演示时商家端与顾客端常分处两个标签页，商家发货/改价后切回顾客端应立即看到最新状态。
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === 'hidden') return;
      loadUserData();
      loadMerchantState();
      loadCatalog();
    };
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [loadUserData, loadMerchantState, loadCatalog]);

  // 首次进入视频页弹出；关闭后本次打开不反复打扰，已签到账号不自动弹。
  useEffect(() => {
    if (tab !== 'video' || bootActive || !userReady || authOpen || sub || liveRoom >= 0) return;
    const key = `${user?.username || 'guest'}:${signDate}`;
    if (userState.signedDate !== signDate && !signShownRef.current.has(key)) {
      signShownRef.current.add(key);
      setSignOpen(true);
    }
  }, [tab, bootActive, userReady, user?.username, signDate, userState.signedDate, authOpen, sub, liveRoom]);

  // 夜间模式：持久化设置真实作用于顾客端界面
  useEffect(() => {
    document.querySelector('.phone')?.classList.toggle('night', token()?!!userState.settings?.夜间模式:guestNight);
  }, [userState.settings?.夜间模式,guestNight,user]);

  // Keep legacy local optimistic feedback, but serialize actual state reads/writes
  // so unrelated later snapshots cannot overwrite confirmed chats or coupons.
  const mutateUserState=useCallback((patch,{optimistic=false}={})=>{
    const owner=token(),generation=stateGenerationRef.current;
    if(!owner){
      if(optimistic){const next=applyUserPatch(userStateRef.current,patch).data;userStateRef.current=next;setUserState(next);}
      else{setAuthOpen(true);toast('请先登录后再使用');}
      return Promise.resolve(null);
    }
    const op={patch,optimistic,owner,generation};
    if(optimistic){
      const next=applyUserPatch(userStateRef.current,patch).data;
      userStateRef.current=next;setUserState(next);
    }
    pendingStateRef.current.push(op);
    const current=()=>generation===stateGenerationRef.current&&owner===token();
    const remove=()=>{pendingStateRef.current=pendingStateRef.current.filter(x=>x!==op);};
    const task=stateQueueRef.current.then(async()=>{
      if(!current()){remove();return null;}
      let lastRead=committedStateRef.current,lastVersion=stateVerRef.current.own;
      try{
        const result=await persistUserPatch({
          read:()=>api('state-get',{}),write:data=>api('state-set',data),
          isCurrent:current,defaults:DEFAULT_USER_STATE,patch,
          onRead:(base,version)=>{lastRead=base;lastVersion=version;}
        });
        remove();
        if(result===STALE_USER_STATE||!current()){
          if(generation===stateGenerationRef.current&&!token()){resetCustomerData(true);setAuthOpen(true);toast('登录已失效，请重新登录');}
          return null;
        }
        publishUserSnapshot(result.data,result.version);
        return result;
      }catch(e){
        remove();
        if(current()){
          publishUserSnapshot(lastRead,lastVersion);
          toast(optimistic?'账号状态同步失败，请重试':(e.message||'保存失败')+'；提交结果请刷新核对');
        }else if(generation===stateGenerationRef.current&&!token()){
          resetCustomerData(true);setAuthOpen(true);toast('登录已失效，请重新登录');
        }
        return null;
      }
    });
    stateQueueRef.current=task.catch(()=>{});
    return task;
  },[toast,publishUserSnapshot,resetCustomerData]);
  const patchUserState=useCallback(patch=>mutateUserState(patch,{optimistic:true}),[mutateUserState]);
  const confirmUserState=useCallback(patch=>mutateUserState(patch),[mutateUserState]);
  const submitComment=useCallback(async()=>{
    const el=document.getElementById('commentInput'),text=el?.value?.trim();
    if(!text){toast('请先输入留言内容');return;}
    const owner=token(),generation=stateGenerationRef.current;
    if(!owner){setAuthOpen(true);toast('登录后可发表并保存评论');return;}
    if(!user?.username){toast('账号信息加载中，请稍后重试');return;}
    if(commentPendingRef.current)return;
    const seed=commentFor,old=commentDraftRef.current;
    const draft=old?.owner===owner&&old.seed===seed&&old.text===text?old:{owner,seed,text,id:newChatId('comment')};
    commentDraftRef.current=draft;commentPendingRef.current=draft;setCommentBusy(true);
    const current=()=>owner===token()&&generation===stateGenerationRef.current&&commentPendingRef.current===draft&&document.getElementById('commentInput')===el;
    try{
      const result=await confirmUserState(u=>{
        const previous=u.videoComments?.[seed]||[];
        if(previous.some(c=>c.id===draft.id))return {};
        return {videoComments:{...(u.videoComments||{}),[seed]:[{id:draft.id,u:user.username,t:text,n:'0'},...previous]}};
      });
      if(result&&current()){if(el.value.trim()===text)el.value='';commentDraftRef.current=null;toast('评论已保存');}
    }finally{if(commentPendingRef.current===draft){commentPendingRef.current=null;setCommentBusy(false);}}
  },[commentFor,user?.username,confirmUserState,toast]);
  const clearBrowsing=useCallback(async(includeSearch=false)=>{
    const patch=clearBrowsingPatch(includeSearch);
    if(!token()){await patchUserState(patch);toast(includeSearch?'访客浏览与搜索记录已清空':'访客浏览记录已清空');return true;}
    const r=await confirmUserState(()=>patch);
    if(r){toast(includeSearch?'账号浏览与搜索记录已清空':'账号浏览足迹已清空');return true;}return false;
  },[patchUserState,confirmUserState,toast]);
  const toggleSetting=useCallback(async(key)=>{
    if(!token()&&key==='夜间模式'){
      const next=!guestNightRef.current;guestNightRef.current=next;setGuestNight(next);
      try{localStorage.setItem('heji_guest_night',next?'1':'0');toast('访客夜间模式已保存到本机');}catch{toast('存储不可用，仅当前会话生效');}return;
    }
    if(!token()){setAuthOpen(true);toast('登录后可保存账号设置');return;}
    if(settingsBusyRef.current.has(key)){toast('正在保存设置，请稍候');return;}
    const marker={};settingsBusyRef.current.set(key,marker);setSettingsBusy(v=>({...v,[key]:true}));
    try{const r=await confirmUserState(u=>({settings:{...DEFAULT_USER_STATE.settings,...(u.settings||{}),[key]:!(u.settings?.[key]??DEFAULT_USER_STATE.settings[key])}}));if(r)toast('账号设置已保存');}
    finally{if(settingsBusyRef.current.get(key)===marker){settingsBusyRef.current.delete(key);setSettingsBusy(v=>{const n={...v};delete n[key];return n;});}}
  },[confirmUserState,guestNight,toast]);

  const copyText = useCallback(async (text, label = '已复制') => {
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
      else {
        const ta = document.createElement('textarea');
        ta.value = text; document.body.appendChild(ta); ta.select();
        const ok=document.execCommand('copy'); ta.remove(); if(!ok) throw Error('copy failed');
      }
    } catch { toast('复制失败，请手动复制'); return; }
    toast(label);
  }, [toast]);

  const imgOf = useCallback((image) => catalog.images?.[String(image)] || `/photo/${image}`, [catalog.images]);

  const goTab = useCallback((t) => {
    setTab(t);
    setSubStack([]); setSubState(s=>({...s,pendingOrder:null}));
    if (t !== 'video') { setSignOpen(false); setCommentFor(-1); }
    window.scrollTo(0, 0);
  }, []);

  const saveCurrentSubScroll=useCallback(()=>subScrollMemory.current.save(currentSubRef.current?.key,document.getElementById('subBody')),[]);
  const openSubView = useCallback((view, arg) => {
    saveCurrentSubScroll();
    setSubStack(stack => [...stack, { view, arg, key: ++subSeq.current }]);
  }, [saveCurrentSubScroll]);
  const closeSub = useCallback(() => setSubStack(stack=>stack.slice(0,-1)), []);
  const isCurrentSub=useCallback(key=>currentSubRef.current?.key===key,[]);
  const replaceSubView=useCallback((key,view,arg)=>setSubStack(stack=>stack.at(-1)?.key===key?[...stack.slice(0,-1),{view,arg,key:++subSeq.current}]:stack),[]);
  useEffect(()=>subScrollMemory.current.prune(subStack),[subStack]);
  useEffect(()=>{if(!subStack.some(v=>v.view==='checkout')) setSubState(s=>s.pendingOrder?{...s,pendingOrder:null}:s);
    if(!subStack.some(v=>v.view==='checkout'||v.view==='paypwd'))payOpeningRef.current=false;
  },[subStack]);

  // 后端商品 -> 展示商品（统一字段，顾客端所有商品入口共用）
  const toGood = useCallback((g) => ({
    id: g.id, category:g.category,nm: g.name, pr: yuan(g.price), old: yuan(Math.round(g.price * 1.4)),
    img: imgOf(g.image), tags: [g.category, g.origin, '产地直发'],
    sold: `库存 ${g.stock} 件`, stock: g.stock, price: g.price, game: g.game || '',
  }), [imgOf]);

  // 广告：点商品先看广告；真关闭进入详情；假关闭进入落地页
  const openAd = useCallback((g, from) => {
    const found=exactProduct(catalog.goods,g?.id);
    if(!found){toast('该商品已下架或暂不可用');return;}
    const real=toGood(found);
    const nm = real.nm || '禾集优选好物';
    const fp={id:real.id,nm,img:real.img,pr:real.pr,ts:Date.now()};
    patchUserState(u=>recordFootprint(u,fp));
    adSeqRef.current += 1;
    const gameAd = adSeqRef.current % 2 === 0
      ? GAME_KEYS[((adSeqRef.current / 2 - 1) % GAME_KEYS.length + GAME_KEYS.length) % GAME_KEYS.length]
      : null;
    setAd({
      good: {
        id: real.id, img: real.img, pr: real.pr, nm, old: real.old || '99',
        tags: real.tags || ['产地直发', '包邮'], sold: real.sold || '禾集优选', game: gameAd,
      },
      phase: 'ad',
      from: from || 'home',
    });
  }, [catalog.goods, toGood, patchUserState,toast]);
  const closeAd = useCallback(() => {
    setAd((a) => ({ ...a, phase: 'none' }));
    // 从直播间打开的广告，关闭时返回直播间；否则进入商品详情
    if (ad.from === 'live') return;
    if(ad.good?.id!=null)openSubView('productdetail',{...ad.good});
  }, [openSubView, ad.from,ad.good]);
  // 假关闭：街机广告直接进入可玩小游戏，普通广告进入落地页
  // 落地页承诺「¥2000 国补券已放入你的账户」，此处真正发放，保证文案与结果一致
  const adJump = useCallback(() => {
    if (token()) {
      const coupon={id:'guobu2000',name:'国补叠加券',amount:2000,cond:'满 5000 元可用',expire:'2026-12-31'};
      confirmUserState(u=>addCouponToState(u,coupon,{claimList:false})).then(r=>{
        if(r?.changed)toast('¥2000 国补券已放入你的账户，可在「我的优惠券」查看');
      });
    }
    setAd((a) => ({ ...a, phase: a.good && a.good.game ? 'game' : 'landing' }));
  }, [confirmUserState, toast]);
  // 落地页返回：从直播间打开的返回直播间，否则进入商品详情
  const closeAdLanding = useCallback(() => {
    setAd((a) => ({ ...a, phase: 'none' }));
    if (ad.from === 'live') return;
    if(ad.good?.id!=null)openSubView('productdetail',{...ad.good});
  }, [openSubView, ad.from,ad.good]);

  const startPay = useCallback((amount, title, from) => {
    if(payOpeningRef.current||paymentBusy.current||['checkout','paypwd'].includes(currentSubRef.current?.view)){toast('已有结算流程，请先完成或返回');return false;}
    if(!Number.isFinite(Number(amount))||Number(amount)<=0){toast('结算金额无效');return false;}
    payOpeningRef.current=true;
    setSubState(s=>({...s,payAmt:amount,payTitle:title,payOrder:'',payFrom:from,pendingOrder:null,payResult:null}));
    openSubView('checkout');return true;
  }, [openSubView,toast]);

  const changeCart = useCallback(async (id, delta) => {
    if (!token()) { setAuthOpen(true); return; }
    try {
      const steps = cartDeltaSteps(delta);
      toast('正在更新购物车…');
      await personalQueueRef.current.enqueue(async lease => {
        let applied = 0;
        try {
          for (const step of steps) {
            if (!lease.valid()) return;
            const r = await api('cart', { id, delta: step });
            if (!lease.valid()) return;
            commitPersonal(r); applied++;
          }
          if (lease.valid()) toast(delta > 0 ? '已加入购物车' : '已更新购物车');
        } catch (e) {
          if (handleExpiredPersonal(lease)) return;
          if (lease.valid()) toast(steps.length > 1 && applied > 0 ? `已加入 ${applied} 件，剩余未确认：${e.message}` : e.message);
          // Never retry a mutation automatically: a lost reply may follow a
          // successful server commit. The next FIFO snapshot reconciles it.
        }
      });
    } catch (e) { toast(e.message); }
  }, [toast, commitPersonal, handleExpiredPersonal]);

  const toggleFavorite = useCallback(async (id) => {
    if (!token()) { setAuthOpen(true); return; }
    toast('正在更新收藏…');
    await personalQueueRef.current.enqueue(async lease => {
      try {
        const r = await api('favorite', { id });
        if (!lease.valid()) return;
        commitPersonal(r);
        toast(r.favorites.includes(id) ? '已收藏' : '已取消收藏');
      } catch (e) {
        if (!handleExpiredPersonal(lease) && lease.valid()) toast(e.message);
      }
    });
  }, [toast, commitPersonal, handleExpiredPersonal]);

  const checkoutCart = useCallback(async () => {
    if (!token()) { setAuthOpen(true); return; }
    if (checkoutIntent.current) return;
    const intent = { key: currentSubRef.current?.key };
    checkoutIntent.current = intent;
    try {
      await personalQueueRef.current.enqueue(async lease => {
        // Settle all earlier intentional increments/decrements before pricing;
        // if the user has navigated away, do not unexpectedly open checkout.
        if (!lease.valid() || currentSubRef.current?.key !== intent.key || currentSubRef.current?.view !== 'cart') return;
        // Re-read the server at this queue position: a network loss on an
        // earlier click is ambiguous, and another device may have changed cart.
        try {
          const snapshot=await api('personal');
          if (!lease.valid()) return;
          commitPersonal(snapshot);
        } catch(e) { if(!handleExpiredPersonal(lease)&&lease.valid())toast('购物车暂未同步，请重试');return; }
        if (currentSubRef.current?.key !== intent.key || currentSubRef.current?.view !== 'cart') return;
        const cart = personalRef.current?.cart || {};
        const items = (catalog.goods || []).filter(g => cart[String(g.id)] > 0);
        if (!items.length) { toast('购物车还是空的～'); return; }
        const total = items.reduce((sum,g) => sum+g.price*cart[String(g.id)],0);
        const addrs = profile?.addresses || [];
        const def = addrs.find((a) => a.is_default) || addrs[0];
        if (!def) { toast('请先添加收货地址'); openSubView('address'); return; }
        if(!startPay(yuan(total), '购物车结算 · ' + items.length + ' 种商品', 'cart'))return;
        setSubState((s) => ({ ...s, pendingOrder: {
          request: newOrderRequestId(),
          address_id: def.id, address_version: def.version,
          recipient: def.recipient, phone: def.phone, address: def.address,
          items: items.map((g) => ({ id: g.id, qty: cart[String(g.id)], price: g.price })),
        } }));
      });
    } catch (e) { toast(e.message); }
    finally { if (checkoutIntent.current === intent) checkoutIntent.current = null; }
  }, [profile, toast, openSubView, startPay, catalog.goods, commitPersonal, handleExpiredPersonal]);

  const paymentBusy = useRef(null);
  const currentPayment = useRef(null);
  currentPayment.current = sub?.view === 'paypwd' ? sub.key : null;
  const confirmPayment = useCallback(async () => {
    const key = currentPayment.current;
    if (!key || paymentBusy.current) return false;
    const owner = token();
    if (!owner) { setAuthOpen(true); return false; }
    paymentBusy.current = key;
    const order=subState.pendingOrder;
    const receipt={from:subState.payFrom,amount:subState.payAmt,method:subState.payMethod,title:subState.payTitle};
    let orderId=null;
    try {
      if (['cart','direct'].includes(subState.payFrom) && !order) throw Error('待结算订单已失效，请返回重试');
      if (order) {
        const placed = await personalQueueRef.current.enqueue(async lease => {
          if (!lease.valid() || currentPayment.current !== key) return false;
          let placed;
          try { placed=await api('place', order);
            if(!Number.isSafeInteger(Number(placed?.id))||Number(placed.id)<=0)throw Error('订单编号未确认，请核对我的订单');
          }
          catch(e) { if (handleExpiredPersonal(lease)) return false; throw e; }
          if (!lease.valid()) return false;
          // place deletes bought product lines from cart. Reconcile inside the
          // same FIFO BEFORE any later cart mutation or checkout may observe it.
          try { const p=await api('personal'); if (lease.valid()) commitPersonal(p); }
          catch(e) {
            if (handleExpiredPersonal(lease)) return false;
            if (lease.valid()) { commitPersonal(null); toast('订单已提交，购物车待同步'); }
          }
          return lease.valid()?{id:placed.id}:false;
        });
        if (!placed?.id || token() !== owner) return false;
        orderId=placed.id;
        loadUserData();
      }
      if (token() !== owner) return false;
      if (currentPayment.current !== key) { if(order) toast('订单已提交，请到我的订单查看'); return false; }
      setSubState(s=>({...s,pendingOrder:null,payResult:{...receipt,orderId}}));
      setSubStack(stack => [...stack.filter(v=>v.view!=='checkout'&&v.view!=='paypwd'),{view:'paysuccess',key:++subSeq.current}]);
      return true;
    } catch(e) { if(token()===owner)toast('订单结果未确认：'+e.message+'；请核对订单，重试本次结算使用同一请求编号'); return false; }
    finally { if(paymentBusy.current===key) paymentBusy.current=null; }
  }, [subState.pendingOrder, subState.payFrom,subState.payAmt,subState.payMethod,subState.payTitle, loadUserData, toast, commitPersonal, handleExpiredPersonal]);

  // 立即购买：跳过购物车，直接走收银台 -> 支付成功提交真实订单
  const buyNow = useCallback(async (g, qty = 1) => {
    if (!token()) { setAuthOpen(true); return; }
    const addrs = profile?.addresses || [];
    const def = addrs.find((a) => a.is_default) || addrs[0];
    if (!def) { toast('请先添加收货地址'); openSubView('address'); return; }
    if(!Number.isSafeInteger(qty)||qty<=0||!Number.isFinite(Number(g.stock))||qty>Number(g.stock)){toast('库存不足或数量无效');return;}
    const price = Number(g.price);
    if(!startPay(yuan(price * qty), `${g.name} ${qty} 件`, 'direct'))return;
    setSubState((s) => ({ ...s, pendingOrder: {
      direct: true,
      request: newOrderRequestId(),
      address_id: def.id, address_version: def.version,
      recipient: def.recipient, phone: def.phone, address: def.address,
      items: [{ id: g.id, qty, price }],
    } }));
  }, [token, profile, toast, openSubView, startPay]);

  const runOrderSlot=useCallback(async(id,work)=>{
    if(!token()){setAuthOpen(true);toast('请先登录后再操作订单');return;}
    const owner=token(),generation=stateGenerationRef.current;
    const key=String(id);if(orderBusyRef.current.has(key)){toast('该订单正在处理，请勿重复操作');return;}
    const intent={};orderBusyRef.current.set(key,intent);setOrderBusy(v=>({...v,[key]:true}));
    toast('正在处理订单，请稍候');
    try{
      await ordersQueueRef.current.enqueue(async lease=>{
        if(lease.valid())await work(lease);
        if(lease.expired())handleExpiredPersonal(lease);
      });
    }catch(e){if(generation===stateGenerationRef.current&&!token()){resetCustomerData(true);setAuthOpen(true);toast('登录已失效，请重新登录');}
      else if(owner===token()&&orderBusyRef.current.get(key)===intent)toast(e.message);}
    finally{if(orderBusyRef.current.get(key)===intent){
      orderBusyRef.current.delete(key);setOrderBusy(v=>{const n={...v};delete n[key];return n;});
    }}
  },[toast,handleExpiredPersonal,resetCustomerData]);
  const transitionOrder=useCallback((o,target)=>runOrderSlot(o.id,async lease=>{
    const r=await transitionOrderSafely({id:o.id,target,getOrders:()=>ordersRef.current,
      write:d=>api('transition',d),read:()=>api('orders'),publish:commitOrders,isCurrent:lease.valid});
    if(!lease.valid()||r.kind==='stale')return;
    if(r.kind==='confirmed'||r.kind==='reconciled'||r.kind==='already'){
      toast((target==='已取消'?'订单已取消':'已确认订单收货')+(r.refreshed===false?'；订单详情待刷新':''));
      if(target==='已取消')loadCatalog();
    }else if(r.kind==='invalid')toast('订单不存在或当前状态不允许该操作，请刷新');
    else toast('订单操作结果未确认：'+(r.message||'网络异常')+'；请刷新订单后核对');
  }),[runOrderSlot,commitOrders,toast,loadCatalog]);
  const cancelOrder=useCallback(o=>transitionOrder(o,'已取消'),[transitionOrder]);
  const orderAction=useCallback(async(o,btn)=>{
    if(btn==='催发货'){
      return runOrderSlot(o.id,async lease=>{
        if(findExplicitOrder(ordersRef.current,o.id)?.status!=='待发货'){toast('当前订单不需要催发货');return;}
        const r=await confirmUserState(u=>u.urges?.[o.id]?null:{urges:{...(u.urges||{}),[o.id]:Date.now()}});
        if(lease.valid()&&r)toast(r.changed?'催发货提醒已保存，商家待办可查看':'已提醒，请等待商家处理');
      });
    }
    if(btn==='查物流'||btn==='查看')openSubView('logistics',o.id);
    else if(btn==='去评价'){
      const item=o.items?.[0];
      if(!item){toast('该订单没有可评价的商品');return;}
      openSubView('writeReview',{oid:o.id,pid:item.pid,name:item.name,image:item.image});
    }else if(btn==='取消订单')openSubView('orderdetail',o.id);
  },[toast,openSubView,confirmUserState,runOrderSlot]);

  const runAddress=useCallback(async(operation,a)=>{
    if(!token()){setAuthOpen(true);toast('登录后可管理收货地址');return false;}
    const owner=token(),generation=stateGenerationRef.current;
    const view=currentSubRef.current,key=a.id?'address:'+a.id:'new:'+view?.key;
    if(addressBusyRef.current.has(key)){toast('地址正在处理，请勿重复操作');return false;}
    const marker={};addressBusyRef.current.set(key,marker);setAddressBusy(v=>({...v,[key]:true}));
    const beforeWrite=()=>operation!=='save'||(currentSubRef.current?.key===view?.key&&currentSubRef.current?.view==='addressEdit');
    try{
      const result=await profileQueueRef.current.enqueue(async lease=>{
        const r=await addressMutation({operation,input:a,read:()=>api('profile'),write:(p,d)=>api(p,d),publish:setProfile,isCurrent:lease.valid,beforeWrite});
        if(lease.expired())handleExpiredPersonal(lease);
        if(!lease.valid())return null;
        return r;
      });
      if(owner!==token()||generation!==stateGenerationRef.current||!result||result===PERSONAL_CANCELLED||result.kind==='stale')return false;
      if(['confirmed','reconciled','already'].includes(result.kind)){
        toast(result.message||(operation==='save'?'地址已保存':operation==='delete'?'地址已删除':'已设为默认地址'));
        if(operation==='save'&&beforeWrite())closeSub();
        return true;
      }
      toast(result.kind==='uncertain'?'地址操作结果未确认，请先刷新核对，避免重复新增':result.message||'地址操作失败，请重试');return false;
    }catch(e){
      if(generation===stateGenerationRef.current&&owner===token())toast(e.message||'地址操作失败');return false;
    }finally{if(addressBusyRef.current.get(key)===marker){addressBusyRef.current.delete(key);setAddressBusy(v=>{const n={...v};delete n[key];return n;});}}
  },[toast,closeSub,handleExpiredPersonal]);
  const saveAddress=useCallback(a=>runAddress('save',a),[runAddress]);
  const deleteAddress=useCallback(a=>runAddress('delete',a),[runAddress]);
  const defaultAddress=useCallback(a=>runAddress('default',a),[runAddress]);

  const cancelAuthAttempt=useCallback(()=>{
    const pending=authPendingRef.current;
    authSeq.current++;authPendingRef.current=null;setAuthBusy(false);setAuthError('');
    if(pending?.mode==='register')toast('注册请求可能已提交，如已注册请直接登录');
  },[toast]);
  const closeAuth=useCallback(()=>{
    cancelAuthAttempt();resumeSignRef.current=false;setAuthOpen(false);
  },[cancelAuthAttempt]);
  const switchAuth=useCallback(()=>{
    cancelAuthAttempt();setAuthMode(m=>m==='register'?'login':'register');
  },[cancelAuthAttempt]);
  const doAuth = useCallback(async (username, password) => {
    if(authPendingRef.current)return;
    const error=validateAuth(authMode,username,password);
    if(error){setAuthError(error);return;}
    const seq=++authSeq.current,before=token(),attempt={seq,mode:authMode};
    authPendingRef.current=attempt;setAuthBusy(true);setAuthError('');
    const current=()=>authPendingRef.current===attempt&&seq===authSeq.current&&token()===before;
    try {
      const r=await api(authMode==='register'?'register':'login',{username:username.trim(),password});
      if(!current())return;
      if(typeof r?.token!=='string'||!r.token)throw Error('服务返回登录结果异常');
      resetCustomerData(false);setToken(r.token);
      setAuthOpen(false);setAuthError('');
      toast(authMode==='register'?'注册成功，已登录':'登录成功');
      await loadUserData();
      if(seq===authSeq.current&&token()===r.token&&resumeSignRef.current){resumeSignRef.current=false;setSignOpen(true);}
    }catch(e){
      if(current())setAuthError(e.message||'登录请求失败，请重试');
    }finally{
      if(authPendingRef.current===attempt){authPendingRef.current=null;setAuthBusy(false);}
    }
  }, [authMode, toast, loadUserData, resetCustomerData]);

  // 修改密码：后端改密后 revision+1，旧会话立即失效，需重新登录
  const changePassword = useCallback(async (current, next) => {
    const owner=token();
    const seq=authSeq.current;
    if(!owner){setAuthOpen(true);return false;}
    if(passwordPendingRef.current)return false;
    const error=validatePasswordChange(current,next);
    if(error){toast(error);return false;}
    const intent={owner,seq,key:currentSubRef.current?.key};
    passwordPendingRef.current=intent;setPasswordBusy(true);
    try {
      await api('password', { current, password: next });
      if(token()!==owner||seq!==authSeq.current)return false;
      authSeq.current += 1;
      setToken(''); resetCustomerData(true);
      if(currentSubRef.current?.key===intent.key)closeSub();
      toast('密码已修改，请重新登录');
      setAuthMode('login');setAuthOpen(true);
      return true;
    } catch (e) {
      if(seq===authSeq.current&&!token()){resetCustomerData(true);setAuthOpen(true);toast(e.message);}
      else if(token()===owner&&seq===authSeq.current)toast(e.message);
      return false;
    }finally{if(passwordPendingRef.current===intent){passwordPendingRef.current=null;setPasswordBusy(false);}}
  }, [toast, closeSub, resetCustomerData]);

  const logout = useCallback(async () => {
    const request = api('logout').catch(() => {});
    cancelAuthAttempt();resumeSignRef.current=false;
    setToken(''); resetCustomerData(true);
    setSignOpen(false);
    toast('已退出登录'); closeSub();
    await request;
  }, [toast, closeSub, resetCustomerData,cancelAuthAttempt]);

  const openLiveRoom = useCallback((i) => {
    saveCurrentSubScroll();
    setLiveBaseDepth(subStack.length);
    setLiveRoom(i);
    setLivePins((catalog.goods || []).slice(i, i + 3).map(toGood));
    setLiveLikes(8600 + i * 137);
  }, [catalog.goods, toGood, subStack.length,saveCurrentSubScroll]);
  // 讲解贴片与商品上下架联动：商家下架后自动移除，新品上架自动补位，改价同步更新
  useEffect(() => {
    if (liveRoom < 0) return;
    const live = catalog.goods || [];
    setLivePins((prev) => {
      if (!prev.length && !live.length) return prev;
      const kept = prev
        .map((p) => live.find((g) => g.id === p.id))
        .filter(Boolean)
        .map(toGood);
      const used = new Set(kept.map((x) => x.id));
      for (const g of live) {
        if (kept.length >= 3) break;
        if (!used.has(g.id)) { kept.push(toGood(g)); used.add(g.id); }
      }
      return kept;
    });
  }, [catalog.goods, liveRoom, toGood]);
  // 直播间点赞：无上限，每次点击计数 +1 并飘起一颗爱心
  const likeLive = useCallback(() => {
    setLiveLikes((c) => c + 1);
    const layer = document.getElementById('lrHearts');
    if (layer) {
      const s = document.createElement('span');
      s.className = 'fheart';
      s.style.setProperty('--dx', Math.round(Math.random() * 90 - 45) + 'px');
      s.style.setProperty('--dur', (0.9 + Math.random() * 0.5).toFixed(2) + 's');
      s.innerHTML = '<svg class="ic" aria-hidden="true"><use href="#i-heart"></use></svg>';
      layer.appendChild(s);
      setTimeout(() => s.remove(), 1500);
    }
  }, []);
  // 视频点赞：首次点赞心形变红 + 弹跳 + 计数 +1 并飘出 +1，再点取消
  // likedRef 同步记录，避免连续点击时读到过期的 state
  const likeVideo = (seed, btnEl) => {
    const wasLiked = !!likedRef.current[seed];
    if (wasLiked) {
      delete likedRef.current[seed];
      setLikedVideos((prev) => { const n = { ...prev }; delete n[seed]; return n; });
      return;
    }
    likedRef.current[seed] = true;
    setLikedVideos((prev) => (prev[seed] ? prev : { ...prev, [seed]: true }));
    if (btnEl) {
      const chip = document.createElement('span');
      chip.className = 'plus1';
      chip.textContent = '+1';
      btnEl.appendChild(chip);
      setTimeout(() => chip.remove(), 900);
    }
  };
  // 双击点赞：只加不减，双击位置飘出一颗大爱心
  // 双击会先派发两次 click（点赞→取消），这里统一落为「已点赞」，并只飘大爱心
  const dblLikeVideo = (seed, e) => {
    likedRef.current[seed] = true;
    setLikedVideos((prev) => (prev[seed] ? prev : { ...prev, [seed]: true }));
    const heart = document.createElement('span');
    heart.className = 'bigheart';
    heart.innerHTML = '<svg class="ic" aria-hidden="true"><use href="#i-heart"></use></svg>';
    const rect = e.currentTarget.getBoundingClientRect();
    heart.style.left = (e.clientX - rect.left - 30) + 'px';
    heart.style.top = (e.clientY - rect.top - 30) + 'px';
    e.currentTarget.appendChild(heart);
    setTimeout(() => heart.remove(), 1000);
  };
  const toggleFollow = useCallback((name) => {
    const on = (userStateRef.current.follows || []).includes(name);
    patchUserState((u) => ({
      follows: on ? (u.follows || []).filter((x) => x !== name) : [...(u.follows || []), name],
    }));
    toast(on ? `已取消关注「${name}」` : `关注成功，已加入「${name}」的主页`);
  }, [patchUserState, toast]);

  // 钱相关功能统一登录守卫：未登录时弹出登录框并提示
  const requireLogin = useCallback((action) => {
    if (!token()) {
      setAuthOpen(true);
      toast('请先登录后再使用');
      return;
    }
    action();
  }, [toast]);

  const claimSign = useCallback(() => {
    if (!token()) {
      resumeSignRef.current = true;
      setSignOpen(false);
      setAuthOpen(true);
      toast('登录后即可领取，签到奖励保存在你的账号');
      return;
    }
    if (signBusyRef.current) return;
    const claimId = {};
    signBusyRef.current = claimId;
    setSignBusy(true);
    const ownerToken = token(), generation=stateGenerationRef.current;
    const task = stateQueueRef.current.then(async () => {
      if (ownerToken !== token()||generation!==stateGenerationRef.current) return;
      const r = await api('sign-in');
      if (ownerToken !== token()||generation!==stateGenerationRef.current) return;
      const next = { ...DEFAULT_USER_STATE, ...r.data };
      publishUserSnapshot(next,r.version);
      setSignDate(next.signedDate || localDate());
      toast(r.credited ? `签到成功，${cash(r.reward)} 元已计入演示钱包` : '今天已经领取过啦，明天再来');
      if (r.credited) coins();
    });
    stateQueueRef.current = task.catch((e) => {
      if (signBusyRef.current !== claimId) return;
      toast(e.message + '，可重新领取');
      if (!token()) {
        resumeSignRef.current = true;
        setSignOpen(false);
        setAuthOpen(true);
      }
    }).finally(() => {
      if (signBusyRef.current === claimId) {
        signBusyRef.current = false;
        setSignBusy(false);
      }
    });
  }, [toast, coins,publishUserSnapshot]);

  const follows = userState.follows || [];
  const ctx = {
    subState, setSub: setSubState, user, profile, personal, orders,orderBusy,
    catalogGoods: catalog.goods || [], catalogCategories: catalog.categories || [],
    catalogImages: catalog.images || {}, merchantState, userState, patchUserState,confirmUserState,
    reloadMerchantState: loadMerchantState,
    adGood: ad.good, toast, confetti, coins, goTab, openSubView, closeSub, openAd, startPay,subKey:sub?.key,isCurrentSub,replaceSubView,
    changeCart, toggleFavorite, checkoutCart, buyNow, orderAction, cancelOrder, transitionOrder,
    saveAddress, deleteAddress, defaultAddress, logout, openLiveRoom, requireLogin,
    follows,toggleFollow,changePassword,passwordBusy,footprints:footprintsOf(userState),clearBrowsing,toggleSetting,settingsBusy,addressBusy,
    displaySettings:token()?{...DEFAULT_USER_STATE.settings,...(userState.settings||{})}:{...DEFAULT_USER_STATE.settings,夜间模式:guestNight},reloadOrders:loadUserData,
    copyText, imgOf, toGood, claimSign, signBusy, confirmPayment,
  };

  // Android 硬件返回键 / 桌面 Esc：按浮层、广告、游戏、二级页、分类、底部 Tab 逐级返回
  // 返回 true 表示已消费返回事件；回到首页时返回 false，交给 Android 做「再按一次退出」确认
  useEffect(() => {
    const back = () => {
      if (document.getElementById('reviveAd')) {
        document.querySelector('#reviveAd .padbtn.sm')?.click();
        return true;
      }
      if (ad.phase === 'game' || ad.phase === 'landing' || ad.phase === 'ad') {
        if (ad.phase === 'game') closeAd();
        else setAd((a) => ({ ...a, phase: 'none' }));
        return true;
      }
      if (authOpen) { closeAuth(); return true; }
      if (signOpen) { closeSign(); return true; }
      if (commentFor >= 0) { setCommentFor(-1); return true; }
      if (roomSubVisible) { closeSub(); return true; }
      if (liveRoom >= 0) { setLiveRoom(-1); return true; }
      if (tab === 'home' && homeCat !== '推荐') { changeHomeCat('推荐'); return true; }
      if (tab !== 'home') { goTab('home'); return true; }
      return false;
    };
    window.__hejiBack = back;
    const onKey = (e) => { if (e.key === 'Escape') back(); };
    window.addEventListener('keydown', onKey);
    return () => {
      if (window.__hejiBack === back) delete window.__hejiBack;
      window.removeEventListener('keydown', onKey);
    };
  }, [ad.phase, closeAd, authOpen,closeAuth, signOpen, closeSign, commentFor, liveRoom, roomSubVisible, closeSub, homeCat, tab, goTab,changeHomeCat]);

  const realGoods = useMemo(() => (catalog.goods || []).map(toGood), [catalog.goods, toGood]);
  const homeCats = useMemo(() => ['推荐', ...(catalog.categories || [])], [catalog.categories]);
  const homeIdx = Math.max(0, homeCats.indexOf(homeCat));
  const homeSwipeRef = useRef(null);

  // 分类标签自动平移居中，配合内容横向分页
  useEffect(() => {
    const strip = document.getElementById('cats');
    const on = strip?.querySelector('button.on');
    if (!strip || !on) return;
    const left = on.offsetLeft - strip.clientWidth / 2 + on.clientWidth / 2;
    strip.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
  }, [homeCat, homeCats]);
  const feedGoods = useMemo(
    () => homeCat === '推荐' ? realGoods : realGoods.filter((g) => (g.tags || []).includes(homeCat)),
    [realGoods, homeCat],
  );
  const secList = useMemo(() => {
    const sk = (merchantState.seckills || []).filter((x) => x.status !== '下架');
    const chosen = sk.length
      ? sk.map((x) => {
        const g = realGoods.find((r) => r.id === x.gid);
        if (!g) return null;
        // 后端尚未接入秒杀成交价；只显示真实结算商品价。
        return g;
      }).filter(Boolean)
      : realGoods.slice(0, 4);
    return chosen.slice(0, 4);
  }, [merchantState.seckills, realGoods]);

  const hh = String(Math.floor(countdown / 3600)).padStart(2, '0');
  const mm = String(Math.floor(countdown % 3600 / 60)).padStart(2, '0');
  const ss = String(countdown % 60).padStart(2, '0');

  // 关注的知识作者与官方作者仍刷到其真实短片；旧作者兼容原有内容。
  const followCards = useMemo(() => follows.flatMap((u) => knowledgeFollowSeeds(u, 3 * followPage,animations,userSeeds).map((seed) => ({ seed, u }))), [follows, followPage]);
  const cards = vTab === 'rec' ? videoList : followCards;
  const currentIndex=clampFeedIndex(videoIdx,cards.length);
  useLayoutEffect(()=>{
    const result=reconcileFeedClamp({pending:feedClampPending.current,epoch:feedEpoch,requestedIndex:videoIdx,currentIndex,visible:tab==='video',element:feedElement.current,length:cards.length});
    feedClampPending.current=result.pending;
    if(result.index!==videoIdx)setVideoIdx(result.index);
  },[videoIdx,currentIndex,feedEpoch,tab,cards.length]);
  const visibleStart=Math.max(0,currentIndex-2), visibleEnd=Math.min(cards.length,currentIndex+3);
  const feedActive=tab==='video'&&!bootActive&&!sub&&!authOpen&&!signOpen&&liveRoom<0&&commentFor<0&&ad.phase==='none';

  return (
    <div className="phone reference-layout">
      {catalogError && !bootActive ? <button className="catalog-retry" onClick={loadCatalog}>{catalogError} · 点击重试</button>:null}
      {/* 首页 */}
      <div id="page-home" className={'page ' + (tab === 'home' ? 'on' : '')}>
        <div className="topbar">
          <div className="toprow">
            <div className="logo">禾集</div>
            <button type="button" className="search" onClick={() => openSubView('search')}>
              <Icon name="i-search" /> <span>搜时令好物 · 产地直发</span>
            </button>
            <button type="button" className="msg ui-action" onClick={() => goTab('chat')} aria-label="打开聊天中心">
              <Icon name="i-comment" /><i>{user ? (serviceUnread(userState).length || '') : ''}</i>
            </button>
          </div>
          <div className="cats" id="cats">
            {homeCats.map((c) => (
              <button type="button" key={c} data-cat={c} className={'ui-action ' + (c === homeCat ? 'on' : '')} aria-pressed={c === homeCat} onClick={() => changeHomeCat(c)}>{c}</button>
            ))}
          </div>
        </div>
        <div className="home-pager" id="homePager" onTouchStart={(e) => {
          const t = e.touches[0];
          homeSwipeRef.current = t ? { x: t.clientX, y: t.clientY } : null;
        }} onTouchEnd={(e) => {
          const s = homeSwipeRef.current;
          homeSwipeRef.current = null;
          const t = e.changedTouches[0];
          if (!s || !t) return;
          const dx = t.clientX - s.x, dy = t.clientY - s.y;
          if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
          const next = homeIdx + (dx < 0 ? 1 : -1);
          if (next >= 0 && next < homeCats.length) changeHomeCat(homeCats[next]);
        }}>
          <div className="home-pager-track" id="homePagerTrack" style={{ transform: 'translateX(-' + (homeIdx * 100) + '%)' }}>
            <div className={'home-pane home-pane-rec'+(homeIdx===0?' current':'')} data-cat="推荐" aria-hidden={homeIdx!==0} inert={homeIdx===0?undefined:''}>
        <div className="notice"><span className="lab">公告</span><div className="track"><span>禾集惠购狂欢节 · 国补至高省 ¥2000 · 产地直发坏果包赔 · 限时秒杀进行中</span></div></div>
        <div className="king">
          {[
            { ic: 'zap', t: '限时秒杀', v: 'channel', a: '限时秒杀', tone: 't1' },
            { ic: 'wallet-cards', t: '充值中心', v: 'recharge', tone: 't2' },
            { ic: 'badge-percent', t: '9块9特卖', v: 'channel', a: '9块9特卖', tone: 't3' },
            { ic: 'trending-up', t: '潮流好价', v: 'channel', a: '潮流好价', tone: 't4' },
            { ic: 'ticket-percent', t: '领券中心', v: 'couponcenter', tone: 't5' },
          ].map((k) => (
            <button type="button" className="ui-action" key={k.t} onClick={() => openSubView(k.v, k.a)}><span className={'ic ' + k.tone}><Lucide name={k.ic} size={26} /></span><span>{k.t}</span></button>
          ))}
        </div>
        <div className="veg veg-compact">
          <div className="txt" onClick={() => openSubView('vege')}><b>禾集买菜</b><span>产地直发</span><span>明天自提</span></div>
          <div className="fresh-items">{realGoods.filter((g) => g.tags.includes('时令水果') || g.tags.includes('新鲜蔬菜')).slice(0, 3).map((g) => <button className="fresh-item" key={g.id} onClick={() => openAd(g)} aria-label={g.nm}><img src={g.img} alt={g.nm} /><b>¥{g.pr}</b></button>)}</div>
        </div>
        <div className="guobu">
          <span className="tag">国补专区</span><h1>国家补贴 · 至高省 ¥2000</h1><p>家电 / 数码 / 生鲜 限时叠加补贴</p>
          <button className="btn-claim" onClick={() => ctx.requireLogin(async() => {
            const coupon={id:'guobu2000',name:'国补叠加券',amount:2000,cond:'满 5000 元可用',expire:'2026-12-31'};
            const r=await confirmUserState(u=>addCouponToState(u,coupon,{claimList:false}));
            if(!r)return;
            if(!r.changed){ctx.toast('国补券已领取，可在「我的优惠券」查看');return;}
            ctx.toast('领取成功！¥2000 国补券已放入账户');ctx.confetti();
          })}>立即领取</button>
        </div>
        <div className="card">
          <div className="card-h"><b>限时活动 · 商品现价</b><span className="count">{hh}:{mm}:{ss}</span><small onClick={() => openSubView('channel', '限时秒杀')}>更多</small></div>
          <div className="sec-list" id="seclist">
            {secList.map((g, i) => <div className="sec-item" key={g.id} onClick={() => openAd(g)}><img src={g.img} alt="" /><div className="nm">{g.nm}</div><div className="pr">¥{g.pr}<s>¥{g.old}</s></div><div className="bar"><i style={{ width: (72 + i * 7) + '%' }} /></div></div>)}
          </div>
        </div>
        <div className="feed-h"><span>为你推荐</span></div>
        <div className="feed" id="feed">
          {feedGoods.map((g, i) => {
            const price = String(g.pr);
            return (
              <div className="good" key={g.id} onClick={() => openAd(g)}>
                <img src={g.img} alt="" />
                <div className="body">
                  <div className="name">{g.nm}</div>
                  <div className="tags">{(g.tags || []).map((t) => <span key={t}>{t}</span>)}</div>
                  <div className="price"><small>¥</small>{price.split('.')[0]}{price.includes('.') ? <span className="f">.{price.split('.')[1]}</span> : ''}<s>¥{g.old}</s></div>
                  <div className="sold"><span>{i < 2 ? <span className="flash">限时抢</span> : ''}{g.sold}</span><span className="ptag">{g.stock > 0 ? '产地直发' : '暂时缺货'}</span></div>
                </div>
              </div>
            );
          })}
        </div>
            </div>
            {homeCats.slice(1).map((c) => (
              <div className={'home-pane'+(homeCats[homeIdx]===c?' current':'')} key={c} data-cat={c} aria-hidden={homeCats[homeIdx]!==c} inert={homeCats[homeIdx]===c?undefined:''}>
                <HomeChannelPane cat={c} ctx={ctx} realGoods={realGoods} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 短视频：程序化 SVG 场景 + 无限滚动生成 + 关注/推荐双流 */}
      <div id="page-video" className={'page ' + (tab === 'video' ? 'on' : '')}>
        <div className="vp-head">
          <button className="video-back" aria-label="返回首页" onClick={() => goTab('home')}><Lucide name="chevron-left" size={23} /></button>
          <span onClick={() => goTab('live')}>直播</span>
          <span className={vTab === 'follow' ? 'on' : ''} onClick={() => switchVideoTab('follow')}>关注</span>
          <span className={vTab === 'rec' ? 'on' : ''} onClick={() => switchVideoTab('rec')}>推荐</span>
          <span className="vcount" id="vcount">{feedCounter(currentIndex,cards.length)}/{cards.length}{vTab==='follow'?'+':''}</span>
          <button className="video-search video-seeds" aria-label="题材种子库" onClick={() => openSubView('seeds')}><Lucide name="package" size={19} /></button>
          <button className="video-search" aria-label="搜索好物" onClick={() => openSubView('search')}><Lucide name="search" size={21} /></button>
        </div>
        <button className="video-sign-entry" onClick={() => setSignOpen(true)}><Lucide name="gift" size={21} /><span>{userState.signedDate === signDate ? '今日已领取' : '签到领现金'}<small>钱包 {cash(walletTotal(userState))} 元</small></span></button>
        <div className="vfeed" id="vfeed" key={feedEpoch} ref={feedElement} onScroll={(e) => {
          const el = e.currentTarget;
          if(tab!=='video'||!acceptsFeedScroll(feedEpoch,latestFeedEpoch.current,el,feedElement.current)||!el.clientHeight || !cards.length) return;
          feedClampPending.current=null;
          const i = clampFeedIndex(Math.round(el.scrollTop / el.clientHeight),cards.length);
          if (i !== currentIndex) setVideoIdx(i);
          if (vTab==='follow' && i >= cards.length - 2 && appendWatermark.current !== vTab+':'+cards.length) {
            appendWatermark.current=vTab+':'+cards.length;
            setFollowPage((p) => p + 1);
          }
        }}>
          {vTab === 'follow' && followCards.length === 0 ? (
            <div className="vempty">
              <span className="ve-ic"><Icon name="i-user" /></span>
              <b>还没有关注的作者</b>
              <p>去推荐页点「+ 关注」，<br />关注的作者更新会出现在这里</p>
              <button onClick={() => switchVideoTab('rec')}>去推荐页逛逛</button>
            </div>
          ) : <>
            {visibleStart>0&&<div className="vcard-spacer" style={{height:(visibleStart*100)+'%'}}/>}
            {cards.slice(visibleStart,visibleEnd).map((c,offset) => {
            const seed = typeof c === 'number' ? c : c.seed;
            const animation=animationForSeed(seed);
            const knowledge=knowledgeForSeed(seed);
            const active=feedActive&&visibleStart+offset===currentIndex;
            const meta = animation ? {u:'禾集官方',d:animation.title,topic:'#禾集品牌动画',likes:'0'} : knowledge ? knowledgeMeta(knowledge) : genVideoMeta(seed, typeof c === 'number' ? undefined : c.u);
            return (
              <div className={'vcard'+(active?'':' paused')+(animation?' official-animation-card':knowledge?' knowledge-video-card':'')} key={seed} onDoubleClick={(e) => {if(!e.target.closest('[data-media-controls],button')) dblLikeVideo(seed,e);}}
                onTouchStart={(e) => {
                  if(e.target.closest('[data-media-controls],button')){videoSwipeRef.current=null;return;}
                  const t = e.touches.length===1?e.touches[0]:null;
                  videoSwipeRef.current = t ? { x: t.clientX, y: t.clientY, identifier:t.identifier } : null;
                }}
                onTouchCancel={()=>{videoSwipeRef.current=null;}}
                onTouchEnd={(e) => {
                  const s = videoSwipeRef.current;
                  videoSwipeRef.current = null;
                  const t = e.changedTouches.length===1&&e.touches.length===0?e.changedTouches[0]:null;
                  if (!s || !t || t.identifier!==s.identifier) return;
                  const dx = t.clientX - s.x, dy = t.clientY - s.y;
                  // 右滑进入当前视频关联商品（先走广告插屏，真关闭进商详）
                  if (dx > 60 && Math.abs(dy) < 40) {
                    const vg = realGoods[seed % Math.max(1, realGoods.length)];
                    if (vg) openAd(vg, 'video'); else toast('暂无在售商品');
                  }
                }}>
                <div className={'vscene'+(animation?' animation-scene':knowledge?' knowledge-scene':'')} style={{ background: 'none' }}>
                  {animation ? <AnimationView id={animation.id} active={active} placeholder={animation.title}/> : knowledge ? <Suspense fallback={<div className="animation-placeholder">{knowledge.title}</div>}><KnowledgeVideo video={knowledge} active={active} onCopySource={url=>copyText(url,'知识来源链接已复制')}/></Suspense> : active ? <Suspense fallback={null}><SvgScene seed={seed} /></Suspense> : null}
                </div>
                <div className="vshade" />
                <div className="vdisc"><Icon name="i-music" /></div>
                <div className="vinfo"><div className="u" onClick={() => openSubView('host', meta.u)}>@{meta.u}</div>{follows.includes(meta.u) ? null : <span className="vfollow" onClick={(e) => { e.stopPropagation(); toggleFollow(meta.u); }}>+ 关注</span>}<div className="d">{meta.d}</div><div className="topic">{meta.topic}</div></div>
                <div className="vcart" onClick={(e) => {
                  e.stopPropagation();
                  const vg = realGoods[seed % Math.max(1, realGoods.length)];
                  if (vg) openAd(vg, 'video');
                  else ctx.toast('暂无在售商品');
                }}><Icon name="i-cart" /><span>{realGoods.length ? '¥' + realGoods[seed % realGoods.length].pr : '逛逛'}</span><b>去购买</b></div>
                <div className="vside">
                  <div className={'b' + (likedVideos[seed] ? ' liked' : '')} onClick={(e) => likeVideo(seed, e.currentTarget)}><span className="em"><Icon name="i-heart" /></span>{(parseInt(String(meta.likes).replace(/,/g, ''), 10) + (likedVideos[seed] ? 1 : 0)).toLocaleString('en-US')}</div>
                  <button type="button" className="b ui-action" aria-label={'打开评论，共'+((userState.videoComments?.[seed]?.length || 0) + seedComments(seed).length)+'条'} onClick={(e) => {commentTrigger.current=e.currentTarget;setCommentFor(seed);}}><span className="em"><Icon name="i-comment" /></span>{((userState.videoComments?.[seed]?.length || 0) + seedComments(seed).length)}</button>
                  <div className="b" onClick={() => knowledge?copyText(knowledge.title+'\n'+knowledge.source.url,'知识标题及来源已复制'):openSubView('share')}><span className="em"><Icon name="i-share" /></span>分享</div>
                  <div className="b" onClick={() => openSubView('showcase')}><span className="em"><Icon name="i-bag" /></span>橱窗</div>
                </div>
                {!animation&&!knowledge&&<div className="vprog"><i /></div>}
              </div>
            );
          })}
          {visibleEnd<cards.length&&<div className="vcard-spacer" style={{height:((cards.length-visibleEnd)*100)+'%'}}/>}
          </>}
        </div>
      </div>

      {/* 领钱 */}
      <div id="page-claim" className={'page ' + (tab === 'claim' ? 'on' : '')}>
        <div className="topbar"><div className="toprow"><div className="logo">禾集 · 领钱</div></div></div>
        <div className="topbanner"><div><b>天天领现金</b><p>签到、邀友、砍价，多重好礼</p></div><button onClick={() => ctx.requireLogin(() => openSubView('sign'))}>{userState.signedDate === signDate ? '今日已签' : '去签到'}</button></div>
        <div className="monthcard"><div className="mc-l"><b>省钱月卡</b><p>{userState.monthCard ? `已开通 · 已省 ¥${yuan(userState.monthCard.saved || 0)}` : '每月 4 张券 · 省更多'}</p></div><button className="open" onClick={() => ctx.requireLogin(() => openSubView('monthcard'))}>{userState.monthCard ? '查看权益' : '立即开通'}</button></div>
        <div className="bank"><div className="bt">禾集钱包 · 演示余额</div><div className="q">余额 <b>{cash(walletTotal(userState))}</b></div><button onClick={() => ctx.requireLogin(() => openSubView('loan'))}>去借钱</button></div>
        <div className="card"><div className="card-h"><b>每日任务</b><small>做任务领现金</small></div>
          <div className="task-list">
            {[['签到领现金', '去签到', 'sign'], ['邀请好友得红包', '去邀请', 'invite'], ['砍价免费拿', '去砍价', 'bargain'], ['领券中心', '去领券', 'couponcenter'], ['好友红包榜', '去围观', 'moments']].map((t) => (
              <div className="task" key={t[0]}><span className="tic"><Icon name="i-gift" /></span><div style={{ flex: 1 }}><b>{t[0]}</b><p>完成任务得现金奖励</p></div><button onClick={() => ctx.requireLogin(() => openSubView(t[2]))}>{t[1]}</button></div>
            ))}
          </div>
        </div>
      </div>

      {/* 直播 */}
      <div id="page-live" className={'page ' + (tab === 'live' ? 'on' : '')}>
        <div className="live-head"><b>禾集直播</b><span className="go" onClick={() => openSubView('livelist')}>全部直播</span></div>
        <div className="live-grid" id="livegrid">
          {LIVES.map((l, i) => (
            <div className="lcard" key={i} onClick={() => openLiveRoom(i)}>
              <div className="lcover"><div className="lc" style={{ backgroundImage: `url(${l.img})` }} /><div className="lbadge"><i />直播中</div><div className="lview"><Icon name="i-eye" /> {l.view}</div><div className="danmaku"><span>太划算了吧！</span><span>已下单哈哈哈</span><span>主播上链接</span></div><span className="lheart"><Icon name="i-heart" /></span><span className="lheart"><Icon name="i-heart" /></span></div>
              <div className="linfo"><div className="t">{l.t}</div><div className="host"><span>{l.host}</span><b>进入</b></div></div>
            </div>
          ))}
        </div>
      </div>

      {/* 聊天：官方通知、真实物流和客服会话，下方继续推荐好物 */}
      <div id="page-chat" className={'page ' + (tab === 'chat' ? 'on' : '')}>
        <ChatHub ctx={ctx} goods={realGoods} />
      </div>

      {/* 我的 */}
      <div id="page-me" className={'page ' + (tab === 'me' ? 'on' : '')}>
        <div className="me-head">
          <div className="avatar"><Icon name="i-me" /><i>惠</i></div>
          <div className="mi"><b onClick={() => user ? openSubView('account') : setAuthOpen(true)}>{user?.username || '登录 / 注册'}</b><div className="me-addr" onClick={() => ctx.requireLogin(() => openSubView('address'))}><Lucide name="map-pin" size={13} /> 收货地址 <Lucide name="chevron-right" size={12} /></div></div>
          <div className="me-set" onClick={() => openSubView('settings')}><Icon name="i-settings" /> 设置</div>
        </div>
        <div className="monthcard"><div className="mc-l"><b>省钱月卡</b><p>{userState.monthCard ? `已省 ¥${yuan(userState.monthCard.saved || 0)} · 每月 4 张券` : '开通享 4 张券 · 省更多'}</p></div><button className="open" onClick={() => ctx.requireLogin(() => openSubView('monthcard'))}>{userState.monthCard ? '查看权益' : '立即开通'}</button></div>
        <div className="me-sec">
          <div className="sec-t">我的订单 <small onClick={() => ctx.requireLogin(() => { ctx.setSub({ ...subState, orderFilter: '全部' }); openSubView('orders'); })}>全部订单</small></div>
          <div className="me-order-benefits"><Lucide name="shield-check" size={13} /><span>专属客服 · 坏果包赔 · 售后无忧</span></div>
          <div className="order-row">
            {[
              { ic: 'i-wallet', t: '待发货' }, { ic: 'i-truck', t: '配送中' }, { ic: 'i-star', t: '已完成' }, { ic: 'i-rotate', t: '已取消' },
            ].map((o) => {
              const n = orders.filter((x) => x.status === o.t).length;
              return <a key={o.t} onClick={() => ctx.requireLogin(() => { ctx.setSub({ ...subState, orderFilter: o.t }); openSubView('orders'); })}><span className="em"><Icon name={o.ic} />{n > 0 ? <i className="ord-num">{n}</i> : null}</span><span>{o.t}</span></a>;
            })}
          </div>
        </div>
        <div className="me-sec">
          <div className="fn-row">
            {[
              { ic: 'i-heart', t: '商品收藏', v: 'favorites' }, { ic: 'i-coupon', t: '优惠券', v: 'coupons' }, { ic: 'i-clock', t: '历史浏览', v: 'history' }, { ic: 'i-rotate', t: '退款售后', v: 'aftersale' }, { ic: 'i-store', t: '店铺关注', v: 'shops' },
            ].map((f) => <a key={f.t} onClick={() => ctx.requireLogin(() => openSubView(f.v))}><span className="em"><Icon name={f.ic} /></span><span>{f.t}</span></a>)}
          </div>
          <div className="fn-row fn-row-extra">
            <a onClick={() => ctx.requireLogin(() => openSubView('myReviews'))}><span className="em"><Icon name="i-star" /></span><span>我的评价</span></a>
            <a onClick={() => ctx.requireLogin(() => openSubView('groupbuy'))}><span className="em"><Icon name="i-group" /></span><span>我的拼单</span></a>
            <a onClick={() => ctx.requireLogin(() => openSubView('moments'))}><span className="em"><Icon name="i-moments" /></span><span>好友动态</span></a>
            <a onClick={() => ctx.requireLogin(() => openSubView('contacts'))}><span className="em"><Icon name="i-user" /></span><span>通讯录</span></a>
          </div>
        </div>
        <div className="me-sec me-support">
          <div className="mini-row" id="moreRow">
            <span onClick={() => ctx.requireLogin(() => openSubView('service'))}><Icon name="i-service" /> 专属客服</span>
            <span onClick={() => ctx.requireLogin(() => openSubView('train'))}><Icon name="i-train" /> 火车票</span>
            <span onClick={() => ctx.requireLogin(() => openSubView('cart'))}><Icon name="i-cart" /> 购物车</span>
            <span onClick={() => { window.location.href = 'merchant.html'; }}><Icon name="i-store" /> 商家中心</span>
          </div>
        </div>
        <div className="me-promo"><Lucide name="badge-percent" size={35} /><div className="txt"><b>限时秒杀 · 产地好价</b><p>精选农副好物，新鲜直达</p></div><button onClick={() => openSubView('channel', '限时秒杀')}>去抢购</button></div>
        <div className="feed">{realGoods.map((g, i) => <GoodCard key={g.id} g={g} idx={i} ctx={ctx} />)}</div>
      </div>

      {/* 底部导航 */}
      <nav aria-label="主导航" className={'tabbar' + (tab === 'video' ? ' video-nav' : '')} id="tabbar">
        {[
          { k: 'home', t: '首页', ic: 'house' }, { k: 'video', t: '视频', ic: 'clapperboard' },
          { k: 'claim', t: '领钱', ic: 'wallet', center: true }, { k: 'chat', t: '聊天', ic: 'messages-square' }, { k: 'me', t: '我的', ic: 'user' },
        ].map((n) => <button type="button" key={n.k} data-tab={n.k} aria-current={tab===n.k?'page':undefined} className={'ui-action ' + (tab === n.k ? 'on ' : '') + (n.center ? 'center' : '')} onClick={() => goTab(n.k)}><span className="ti"><Lucide name={n.ic} size={21} /></span><span>{n.t}</span></button>)}
      </nav>

      {/* 二级页 */}
      {roomSubVisible ? (
        <div className={'subpage show'+(liveRoom>=0?' live-sub':'')}>
          <div className="sub-head">
            <button type="button" className="sub-back ui-action" onClick={closeSub} aria-label="返回" />
            <b>{SUB_TITLES[sub.view] || (sub.view === 'channel' ? (typeof sub.arg==='object'&&sub.arg?sub.arg.cat+' · '+(categoryModeTitle[sub.arg.mode]||'频道'):(sub.arg||'频道')) : '详情')}</b>
            <span className="sub-right" />
          </div>
          <Suspense key={sub.key} fallback={<div className="sub-scroll" aria-busy="true"/>}>
            <SubScrollBody entryKey={sub.key} memory={subScrollMemory.current}>
              <SubView key={sub.key} view={sub.view} arg={sub.arg} ctx={ctx} />
            </SubScrollBody>
          </Suspense>
        </div>
      ) : null}

      {/* 广告插屏 */}
      <AdOverlay suspendWine={reviveOpen} good={ad.good} phase={ad.phase} onRealClose={closeAd} onFakeClose={adJump} onLandingBack={closeAdLanding}
        benefitClaimed={Boolean(user&&(userState.coupons||[]).some(c=>c.id==='guobu2000'))}
        benefitSub={user ? ((userState.coupons||[]).some(c=>c.id==='guobu2000')?'¥2000 国补券已放入你的账户':'国补券尚未确认领取，可在我的优惠券刷新核对') : '登录后即可领取 ¥2000 国补券'} />


      {/* 街机小游戏：广告假关闭进入，退出后回到商品详情（或直播间） */}
      {ad.phase === 'game' && ad.good && ad.good.game ? (
        <Suspense fallback={null}><GameArcade game={ad.good.game} onExit={closeAd} onReviveAdChange={setReviveOpen} /></Suspense>
      ) : null}

      {/* 每日签到：进入视频页自动出现，也能从视频右上角手动打开 */}
      {signOpen && !authOpen ? <SignIn userState={userState} onClaim={claimSign} onClose={closeSign} busy={signBusy} /> : null}

      {/* 评论抽屉：评论内容写入账号持久化状态 */}
      {commentFor >= 0 ? (
        <div className="mask show" id="maskComment" onClick={(e) => { if (e.target.id === 'maskComment') setCommentFor(-1); }}>
          <div className="comment-sheet" ref={commentDialog} role="dialog" aria-modal="true" aria-labelledby="commentTitle" tabIndex={-1}>
            <div className="ch"><b id="commentTitle">{((userState.videoComments?.[commentFor] || []).length + seedComments(commentFor).length)} 条评论</b><button type="button" className="cx ui-action" onClick={() => setCommentFor(-1)} aria-label="关闭评论"><Icon name="i-x" /></button></div>
            <div className="comment-list">
              {[...(userState.videoComments?.[commentFor] || []), ...seedComments(commentFor)].map((c, i) => <div className="comment" key={i}><div className="av">{c.u[0]}</div><div className="ct"><b>{c.u}</b><p>{c.t}</p><small>{c.n} 赞 · 刚刚</small></div></div>)}
            </div>
            <form className="comment-form" onSubmit={(e)=>{e.preventDefault();if(!commentBusy&&!commentComposing.current)submitComment();}}><input id="commentInput" aria-label="发表评论" placeholder="说点什么…" onCompositionStart={()=>{commentComposing.current=true;}} onCompositionEnd={()=>{commentComposing.current=false;}}/><button type="submit" disabled={commentBusy}>{commentBusy?'保存中…':'发送'}</button></form>
          </div>
        </div>
      ) : null}

      {/* 直播间：程序化 SVG 动画场景 */}
      {liveRoom >= 0 ? (
        <div className="lr-room show" id="liveRoom">
          <div className="lr-scene" id="lrScene" style={{ background: 'none' }}>
            <Suspense fallback={null}><SvgScene seed={liveRoom + 100} /></Suspense>
          </div>
          <div className="lr-shade" />
          <div className="lr-top"><button type="button" className="lr-back ui-action" onClick={() => setLiveRoom(-1)} aria-label="返回" /><div className="lr-host" onClick={() => openSubView('host', LIVES[liveRoom].host)}><span className="av"><Icon name="i-user" /></span><div><b id="lrHost">{LIVES[liveRoom].host}</b><small id="lrView"><Icon name="i-eye" /> {LIVES[liveRoom].view}人</small></div></div><button onClick={() => toggleFollow(LIVES[liveRoom].host)}>{follows.includes(LIVES[liveRoom].host) ? '已关注' : '+ 关注'}</button></div>
          <div className="lr-dan" id="lrDan"><span>欢迎来到直播间～</span><span>主播上链接了！</span></div>
          {livePins.length > 0 ? (
            <div className="lr-pin" id="lrPin">
              <button className="lr-pin-x" aria-label="移除该讲解商品" onClick={(e) => { e.stopPropagation(); const gone = livePins[0]; const rest = livePins.slice(1); setLivePins(rest); toast(rest.length ? '已移除讲解商品，下一个已上架' : '讲解商品已清空'); }}><Icon name="i-x" /></button>
              <div className="lr-pin-card" onClick={() => openAd(livePins[0], 'live')}>
                <img src={livePins[0].img} alt="" />
                <div className="meta"><span className="tag">讲解中</span><div className="nm">{livePins[0].nm}</div><div className="pr">¥{livePins[0].pr}</div></div>
                {livePins.length > 1 ? <span className="more">还有{livePins.length - 1}款</span> : null}
              </div>
            </div>
          ) : null}
          <div className="lr-bar"><input id="lrInput" aria-label="在直播间发言" placeholder="说点什么…" onKeyDown={(e) => { if (e.key === 'Enter'&&!e.nativeEvent.isComposing&&e.keyCode!==229) { const v = e.target.value.trim(); if (!v) return; const d = document.getElementById('lrDan'); const sp = document.createElement('span'); sp.textContent = `我：${v}`; d.appendChild(sp); e.target.value = ''; d.scrollTop = d.scrollHeight; if (d.children.length > 8) d.removeChild(d.firstChild); } }} /><button type="button" className="lr-ic ui-action" onClick={likeLive} aria-label="点赞"><Icon name="i-heart" /><small>{liveLikes.toLocaleString('en-US')}</small></button></div>
          <div className="lr-hearts" id="lrHearts" />
        </div>
      ) : null}

      {/* 登录注册 */}
      {authOpen ? (
        <div className="mask show" onClick={(e) => { if (e.target.classList.contains('mask')) closeAuth(); }}>
          <div className="auth-sheet" ref={authDialog} role="dialog" aria-modal="true" aria-labelledby="authTitle" tabIndex={-1}>
            <div className="ch"><b id="authTitle">{authMode === 'register' ? '注册禾集账号' : '登录禾集'}</b><button type="button" className="cx ui-action" onClick={closeAuth} aria-label="关闭"><Icon name="i-x" /></button></div>
            <form key={authMode} onSubmit={(e) => { e.preventDefault(); const u = e.currentTarget.elements.username.value.trim(); const p = e.currentTarget.elements.password.value; doAuth(u, p); }}>
              <div className="form-row"><label htmlFor="authUsername">用户名</label><input id="authUsername" name="username" placeholder="2-24 位汉字/字母/数字/下划线" autoComplete="username" disabled={authBusy} /></div>
              <div className="form-row"><label htmlFor="authPassword">密码</label><input id="authPassword" name="password" type="password" placeholder={authMode === 'register' ? '至少 8 位' : '请输入密码'} autoComplete={authMode === 'register' ? 'new-password' : 'current-password'} disabled={authBusy} /></div>
              {authError?<p className="auth-error" role="alert">{authError}</p>:null}
              <button className="btn-main" type="submit" disabled={authBusy}>{authBusy?'正在提交…':authMode === 'register' ? '注册并登录' : '登录'}</button>
            </form>
            <button type="button" className="auth-switch ui-action" onClick={switchAuth}>{authMode === 'register' ? '已有账号？立即登录' : '还没有账号？立即注册'}</button>
          </div>
        </div>
      ) : null}

      {/* Toast */}
      <div id="toast" role="status" aria-live="polite" aria-atomic="true" className={toastMsg ? 'show' : ''}>{toastMsg}</div>
    </div>
  );
}
