import {findExplicitOrder} from './chatState.js';
export function newOrderRequestId(){
  return 'HJ-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
}
export const ORDER_TRANSITION_FROM={'已取消':'待发货','已完成':'配送中'};
export async function transitionOrderSafely({id,target,getOrders,write,read,publish,isCurrent}){
  if(!isCurrent())return {kind:'stale'};
  const order=findExplicitOrder(getOrders(),id),before=ORDER_TRANSITION_FROM[target];
  if(!order||!before)return {kind:'invalid'};
  if(order.status===target)return {kind:'already'};
  if(order.status!==before)return {kind:'invalid'};
  let confirmed=false,error;
  try{await write({id:order.id,status:target});confirmed=true;}
  catch(e){error=e;}
  if(!isCurrent())return {kind:'stale'};
  if(confirmed)publish(getOrders().map(o=>String(o.id)===String(id)?{...o,status:target}:o));
  try{
    const snapshot=await read();
    if(!isCurrent())return {kind:'stale'};
    if(!Array.isArray(snapshot))throw Error('订单数据异常');
    const observed=findExplicitOrder(snapshot,id);
    if(confirmed&&observed?.status!==target)return {kind:'confirmed',refreshed:false};
    publish(snapshot);
    if(confirmed)return {kind:'confirmed',refreshed:true};
    if(observed?.status===target)return {kind:'reconciled',refreshed:true};
    return {kind:'uncertain',message:error?.message,refreshed:true};
  }catch(e){
    if(!isCurrent())return {kind:'stale'};
    return confirmed?{kind:'confirmed',refreshed:false}:{kind:'uncertain',message:error?.message,refreshed:false};
  }
}
export function aftersaleLineAmount(item){
  if(!item||!Number.isSafeInteger(item.price)||!Number.isSafeInteger(item.qty)||item.price<0||item.qty<=0)return null;
  const amount=item.price*item.qty;return Number.isSafeInteger(amount)?amount:null;
}
export function addAftersale(state,application){
  const list=Array.isArray(state?.aftersales)?state.aftersales:[];
  if(list.some(a=>a?.id===application.id||a?.status==='处理中'&&String(a.oid)===String(application.oid)&&String(a.pid)===String(application.pid)))return null;
  return {aftersales:[...list,application]};
}
export function orderStatusTrack(o){
  const steps=[{title:'订单已提交',description:'演示订单已登记，未产生真实付款',at:o.created||null}];
  if(o.status==='已取消')steps.push({title:'订单已取消',description:'未发货订单取消，演示库存已回补',at:null});
  else if(o.status==='配送中'||o.status==='已完成'){
    steps.push({title:'商家已发货',description:'商家后台已标记发货，未接入真实快递轨迹',at:o.shipped_at||null});
    if(o.status==='已完成')steps.push({title:'订单已完成',description:'订单状态已完成，不代表真实快递签收',at:null});
  }
  return {steps,pending:o.status==='待发货'?'等待商家标记发货':'未接入实时物流及运单信息'};
}
