// Focus only the top, visible dialog. Keep nested login and comment scopes separate.
const focusable='button:not(:disabled),input:not(:disabled):not([type="hidden"]),select:not(:disabled),textarea:not(:disabled),a[href],[tabindex]:not([tabindex="-1"])';
const usable=el=>Boolean(el && el.isConnected && !el.disabled &&
  !el.closest?.('[inert],[aria-hidden="true"]') && el.getClientRects?.().length);
function moveFocus(el){
  if(!usable(el))return false;
  el.focus({preventScroll:true});
  return true;
}
function scope(doc,root,preferred){
  const mask=root.parentElement;
  // The active mask and toast remain accessible. Restore the old value, not
  // blindly false: some background sections may already be inert.
  const changed=[];
  for(const el of mask?.parentElement?.children||[]){
    if(el===mask||el.id==='toast')continue;
    const old=el.inert;
    if(!old){el.inert=true;changed.push([el,old]);}
  }
  const items=()=>Array.from(root.querySelectorAll(focusable)).filter(usable);
  const focusFirst=()=>moveFocus(items()[0])||moveFocus(root);
  const focusInside=()=>{if(!root.contains(doc.activeElement))focusFirst();};
  const keydown=e=>{
    if(e.key==='Tab'){
      const list=items(),index=list.indexOf(doc.activeElement);
      // Wrap in either direction, including when focus was somehow elsewhere.
      e.preventDefault();
      if(!list.length){focusFirst();return;}
      const next=e.shiftKey?(index<=0?list.length-1:index-1):(index<0||index===list.length-1?0:index+1);
      moveFocus(list[next]);
    }else if(e.key!=='Escape'&&!root.contains(doc.activeElement)){
      e.preventDefault();e.stopPropagation();focusFirst();
    }
  };
  const focusin=e=>{if(!root.contains(e.target))focusFirst();};
  doc.addEventListener('keydown',keydown,true);
  doc.addEventListener('focusin',focusin,true);
  if(!root.contains(preferred)||!moveFocus(preferred))focusFirst();
  return {focusInside,dispose(){
    doc.removeEventListener('keydown',keydown,true);
    doc.removeEventListener('focusin',focusin,true);
    for(const [el,old] of changed)el.inert=old;
  }};
}

export function createDialogFocusManager(doc){
  let comment=null,auth=null,commentReturn=null,authReturn=null,active=null,activeScope=null;
  return {
    update({commentRoot=null,authRoot=null,commentTrigger=null,blocked=false}={}){
      const previous=doc.activeElement;
      const closedComment=comment&&!commentRoot,closedAuth=auth&&!authRoot;
      if(commentRoot&&commentRoot!==comment)commentReturn=commentTrigger||previous;
      if(authRoot&&authRoot!==auth)authReturn=previous;
      comment=commentRoot;auth=authRoot;
      const target=blocked?null:auth||comment;
      if(target===active){activeScope?.focusInside();}
      else{
        activeScope?.dispose();activeScope=null;active=target;
        if(target){
          const preferred=closedAuth&&target===comment?authReturn:previous;
          activeScope=scope(doc,target,preferred);
        }else if(!blocked){
          // Nested login can have been opened from a comment input that no
          // longer exists. In that case try its original comment opener.
          if(closedAuth&&!moveFocus(authReturn))moveFocus(commentReturn);
          else if(!closedAuth&&closedComment)moveFocus(commentReturn);
        }
      }
      if(closedAuth)authReturn=null;
      if(closedComment)commentReturn=null;
    },
    dispose(){activeScope?.dispose();activeScope=null;active=null;comment=null;auth=null;commentReturn=null;authReturn=null;}
  };
}
