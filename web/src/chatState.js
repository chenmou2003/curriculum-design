export function findExplicitOrder(orders,id){
  if(id===null||id===undefined||String(id).trim()===''||!Array.isArray(orders))return null;
  return orders.find(o=>o&&o.id!=null&&String(o.id)===String(id))||null;
}
export function serviceMessages(state){
  const messages=state?.chats?.service;
  return Array.isArray(messages)?messages.filter(m=>m&&typeof m.t==="string"):[];
}
export function messageRole(m){
  if(m?.role==='buyer'||m?.role==='merchant')return m.role;
  if(m?.me===false&&(/^(您好，我是禾集专属客服|订单、国补券、月卡、售后相关问题都可以|收到～ 关于「)/).test(m.t||''))return 'demo';
  return 'legacy';
}
export function serviceUnread(state){
  const read=new Set(Array.isArray(state?.serviceReadIds)?state.serviceReadIds:[]),seen=new Set();
  return serviceMessages(state).filter(m=>{if(messageRole(m)!=='merchant'||typeof m.id!=='string'||!m.id||read.has(m.id)||seen.has(m.id))return false;seen.add(m.id);return true;});
}
export function markServiceRead(state,seenIds){
  const read=new Set(Array.isArray(state?.serviceReadIds)?state.serviceReadIds:[]);
  const present=new Set(serviceMessages(state).filter(m=>messageRole(m)==='merchant').map(m=>m.id));
  let changed=false;
  for(const id of Array.isArray(seenIds)?seenIds:[])if(present.has(id)&&!read.has(id)){read.add(id);changed=true;}
  return changed?{serviceReadIds:[...read]}:null;
}
export function appendServiceMessage(state,message){
  const list=Array.isArray(state?.chats?.service)?state.chats.service:[];
  if(!message||message.role!=="buyer"||typeof message.id!=="string"||!message.id||typeof message.t!=="string"||!message.t.trim())throw Error("消息内容无效");
  if(list.some(m=>m?.id===message.id))return null;
  return {chats:{...(state.chats||{}),service:[...list,message]}};
}
export function addCouponToState(state,coupon,{claimList=true}={}){
  if(!coupon||typeof coupon.id!=="string"||!coupon.id)throw Error("优惠券无效");
  const claimed=Array.isArray(state.claimedCoupons)?state.claimedCoupons:[],owned=Array.isArray(state.coupons)?state.coupons:[];
  if(claimed.includes(coupon.id)||owned.some(c=>c?.id===coupon.id))return null;
  return {coupons:[{...coupon,status:'可用'},...owned],...(claimList?{claimedCoupons:[...claimed,coupon.id]}:{})};
}
export function newChatId(role){return role+'-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);}
