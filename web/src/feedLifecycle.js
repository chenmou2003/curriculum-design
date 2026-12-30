import {animationForSeed} from './animationCatalog.js';

export function clampFeedIndex(index,length){
  if(!Number.isInteger(length)||length<=0)return 0;
  return Math.max(0,Math.min(length-1,Number.isFinite(index)?Math.round(index):0));
}
export function feedCounter(index,length){
  return length>0?clampFeedIndex(index,length)+1:0;
}
export function appendRecommendationSeeds(prev,count=3){
  const used=new Set(prev);
  let max=0;
  for(const n of prev)if(Number.isSafeInteger(n)&&n>=0&&!animationForSeed(n))max=Math.max(max,n);
  let next=max===Number.MAX_SAFE_INTEGER?1:max+1;
  const added=[];
  while(added.length<count){
    if(!used.has(next)&&!animationForSeed(next)){used.add(next);added.push(next);}
    next=next===Number.MAX_SAFE_INTEGER?1:next+1;
  }
  return [...prev,...added];
}

// A newly mounted scroll container owns each tab generation. Events queued
// by the previous container are ignored even before React commits the switch.
export function acceptsFeedScroll(epoch,latestEpoch,element,currentElement){
  return epoch===latestEpoch&&element===currentElement&&!!element;
}
export function positionFeedInstant(element,index){
  if(!element||!Number.isFinite(element.clientHeight)||element.clientHeight<=0||!Number.isFinite(index))return false;
  const target=Math.max(0,index)*element.clientHeight;
  // CSS scroll-behavior:auto must be in force during the assignment, even in
  // WebViews where the ScrollOptions instant value is not supported.
  const previous=element.style?.scrollBehavior;
  if(element.style)element.style.scrollBehavior='auto';
  try{element.scrollTop=target;}catch{return false;}finally{if(element.style)element.style.scrollBehavior=previous||'';}
  return Number.isFinite(element.scrollTop)&&Math.abs(element.scrollTop-target)<=1;
}

// Null means hidden / unmeasurable; do not infer a visible card.
export function observedFeedIndex(element,length){
  if(!element||!Number.isFinite(element.clientHeight)||element.clientHeight<=0||!Number.isFinite(element.scrollTop)||!Number.isInteger(length)||length<=0)return null;
  return clampFeedIndex(element.scrollTop/element.clientHeight,length);
}

// One bounded correction, no timers or automatic reload. A hidden container
// retains its requested clamp until the next visible layout. A visible
// browser clamp uses actual observed index rather than pretending success.
export function reconcileFeedClamp({pending,epoch,requestedIndex,currentIndex,visible,element,length}){
  let job=pending?.epoch===epoch?pending:null;
  if(requestedIndex!==currentIndex)job={epoch,index:currentIndex};
  if(!job)return {pending:null,index:currentIndex};
  if(length<=0)return {pending:visible?null:{epoch,index:0},index:0};
  if(!visible)return {pending:job,index:currentIndex};
  if(positionFeedInstant(element,job.index))return {pending:null,index:job.index};
  const observed=observedFeedIndex(element,length);
  return observed===null?{pending:job,index:currentIndex}:{pending:null,index:observed};
}

// The same lazy owner is used by feed cards, ad overlay, and reward view.
export function createLazyAnimationSession(factory){
  let session=null,attempted=false,disposed=false;
  return {
    get current(){return session;},
    setActive(active){
      if(disposed)return;
      if(!active){session?.setActive(false);return;}
      if(attempted){session?.setActive(true);return;}
      attempted=true;session=factory();
    },
    destroy(){if(disposed)return;disposed=true;const owned=session;session=null;owned?.destroy();}
  };
}
