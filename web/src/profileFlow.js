export function footprintsOf(state){
  return Array.isArray(state?.footprints)?state.footprints.filter(x=>x&&typeof x.nm==='string'):[];
}
export function recordFootprint(state,entry){
  return {footprints:[entry,...footprintsOf(state).filter(x=>entry.id!=null&&x.id!=null?String(x.id)!==String(entry.id):x.nm!==entry.nm)].slice(0,20)};
}
export function clearBrowsingPatch(includeSearch=false){return {footprints:[],...(includeSearch?{searchHistory:[]}:{})};}
export function categoryGoods(goods,cat,mode='all'){
  const list=(Array.isArray(goods)?goods:[]).filter(x=>x&&x.category===cat);
  if(mode==='price')return list.filter(x=>Number.isFinite(Number(x.price))).sort((a,b)=>Number(a.price)-Number(b.price)||Number(a.id)-Number(b.id));
  if(mode==='stock')return list.filter(x=>Number(x.stock)>0).sort((a,b)=>Number(b.stock)-Number(a.stock)||Number(a.id)-Number(b.id));
  return list;
}
export const categoryModeTitle={price:'价格排行',stock:'库存优先'};
export function addressesOf(profile){return Array.isArray(profile?.addresses)?profile.addresses:[];}
const matching=(a,b)=>String(a?.id)===String(b);
function fields(input){return {recipient:String(input.name??input.recipient??'').trim(),phone:String(input.phone??'').trim(),address:String(input.address??'').trim()};}
function sameAddress(a,b){return a?.recipient===b.recipient&&a?.phone===b.phone&&a?.address===b.address;}
export function validAddress(d){return d.recipient&&Array.from(d.recipient).length<=30&&/^1[0-9]{10}$/.test(d.phone)&&d.address&&Array.from(d.address).length<=150;}
export async function addressMutation({operation,input,read,write,publish,isCurrent,beforeWrite=()=>true}){
  if(!isCurrent()||!beforeWrite())return {kind:'stale'};
  let base;
  try{base=await read();}catch(e){return isCurrent()?{kind:'read-failed',message:e.message}:{kind:'stale'};}
  if(!isCurrent()||!beforeWrite())return {kind:'stale'};
  if(!Array.isArray(base?.addresses))return {kind:'read-failed',message:'地址列表异常'};
  publish(base);
  const list=addressesOf(base), editing=input.id!=null&&Number(input.id)>0, old=list.find(a=>matching(a,input.id));
  let body,path,verify;
  if(operation==='save'){
    if(input.id!=null&&Number(input.id)!==0&&(!Number.isSafeInteger(Number(input.id))||Number(input.id)<1))return {kind:'invalid',message:'地址编号无效'};
    const d=fields(input);
    if(!validAddress(d))return {kind:'invalid',message:'请检查姓名、11位手机号及详细地址'};
    if(editing){
      if(!old||old.version!==input.version)return {kind:'invalid',message:'地址不存在或已变化，请返回重新选择'};
      if(sameAddress(old,d))return {kind:'already',message:'地址内容未变化'};
      body={id:old.id,version:input.version,...d};
      verify=next=>addressesOf(next).some(a=>matching(a,old.id)&&sameAddress(a,d));
    }else{
      if(list.some(a=>sameAddress(a,d)))return {kind:'already',message:'相同地址已存在，请直接使用'};
      body={...d,is_default:true};
      verify=next=>addressesOf(next).some(a=>sameAddress(a,d));
    }
    path='address-save';
  }else if(operation==='delete'||operation==='default'){
    if(!old)return {kind:operation==='delete'?'already':'invalid',message:'该地址已不存在'};
    if(operation==='default'&&old.is_default)return {kind:'already',message:'已经是默认地址'};
    if(old.version!==input.version)return {kind:'invalid',message:'地址已变化，请刷新后再试'};
    body={id:old.id,version:old.version};path='address-'+operation;
    verify=next=>operation==='delete'?!addressesOf(next).some(a=>matching(a,old.id)):
      addressesOf(next).some(a=>matching(a,old.id)&&a.is_default);
  }else return {kind:'invalid',message:'操作不支持'};
  if(!isCurrent()||!beforeWrite())return {kind:'stale'};
  let error;
  try{
    const next=await write(path,body);
    if(!isCurrent())return {kind:'stale'};
    if(!Array.isArray(next?.addresses)||!verify(next))throw Error('地址结果未确认');
    publish(next);return {kind:'confirmed'};
  }catch(e){error=e;}
  if(!isCurrent())return {kind:'stale'};
  try{
    const next=await read();if(!isCurrent())return {kind:'stale'};
    if(Array.isArray(next?.addresses)){publish(next);if(verify(next))return {kind:'reconciled'};}
  }catch{}
  return isCurrent()?{kind:'uncertain',message:error?.message}:{kind:'stale'};
}
