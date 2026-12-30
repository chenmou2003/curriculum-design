export const VERSION_CONFLICT='状态已变更，请刷新后重试';
export const STALE_USER_STATE=Symbol('stale-user-state');
export function applyUserPatch(base,patchOrFn){
  const patch=typeof patchOrFn==='function'?patchOrFn(base):patchOrFn;
  return patch&&Object.keys(patch).length?{changed:true,data:{...base,...patch}}:{changed:false,data:base};
}
/** One queue operation re-reads the current snapshot; retry only proven version conflict. */
export async function persistUserPatch({read,write,isCurrent,defaults,patch,onRead=()=>{}}){
  for(let attempt=0;attempt<2;attempt++){
    if(!isCurrent())return STALE_USER_STATE;
    const cur=await read();
    if(!isCurrent())return STALE_USER_STATE;
    const base={...defaults,...(cur.data||{})};
    onRead(base,cur.version);
    const result=applyUserPatch(base,patch);
    if(!result.changed)return {...result,version:cur.version};
    try{
      const r=await write({data:result.data,version:cur.version});
      if(!isCurrent())return STALE_USER_STATE;
      return {...result,version:r.version};
    }catch(e){if(!isCurrent())return STALE_USER_STATE;if(attempt!==0||e.message!==VERSION_CONFLICT)throw e;}
  }
}
