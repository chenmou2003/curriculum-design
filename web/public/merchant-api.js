(function (global) {
  'use strict';
  const KEY = 'heji_admin_token';
  const NETWORK = '网络异常，请确认后端已启动';
  const UNCERTAIN = '网络异常，提交结果未确认；请刷新核对后再试';
  function createMerchantApi(host, {onExpired=()=>{}, timeoutMs=25000}={}) {
    const pending = new Map();
    let seq=0;
    const page = Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
    const token=()=>host.localStorage.getItem(KEY);
    host.__hejiNativeResolve = (id, result)=>{
      const cb=pending.get(id);
      if(cb){pending.delete(id); cb(result);}
    };
    async function request(path,data={}) {
      if(!/^[A-Za-z0-9_-]+$/.test(path)) throw new Error('接口地址无效');
      const t=token(), headers={'Content-Type':'application/json'};
      if(t)headers.Authorization=t;
      const controller=typeof host.AbortController==='function'?new host.AbortController():null;
      let timer, nativeId;
      const timeout = new Promise((_,reject)=>{
        timer=host.setTimeout(()=>{
          if(nativeId)pending.delete(nativeId);
          reject(new Error(UNCERTAIN));
          controller?.abort();
        },timeoutMs);
      });
      async function run(){
        if(typeof host.HejiNative?.fetch==='function'){
          nativeId='merchant-'+page+'-'+(++seq);
          const raw=await new Promise((resolve,reject)=>{
            pending.set(nativeId,resolve);
            try{ host.HejiNative.fetch(nativeId,'POST','/api/'+path,JSON.stringify(data),JSON.stringify(headers)); }
            catch(e){pending.delete(nativeId);reject(e);}
          });
          const bytes=Uint8Array.from(host.atob(raw.bodyBase64||''),c=>c.charCodeAt(0));
          let body;
          try{body=JSON.parse(new host.TextDecoder('utf-8').decode(bytes));}
          catch{body={};}
          return {status:Number(raw.status),ok:raw.status>=200&&raw.status<300,body};
        }
        const res=await host.fetch('/api/'+path,{method:'POST',headers,body:JSON.stringify(data),...(controller?{signal:controller.signal}:{})});
        return {status:res.status,ok:res.ok,body:await res.json().catch(()=>({}))};
      }
      try{
        let response;
        try{response=await Promise.race([run(),timeout]);}
        catch(e){if(e.message===UNCERTAIN)throw e;throw new Error(NETWORK+'；如已提交，请先刷新核对');}
        if(token()!==t)throw new Error('商家会话已变更，请重新操作');
        if(!response.ok){
          if(response.status===401&&t&&token()===t){host.localStorage.removeItem(KEY);onExpired();}
          throw new Error(response.status===502 ? UNCERTAIN : response.body?.error||'请求失败');
        }
        return response.body;
      } finally {
        host.clearTimeout(timer);
        if(nativeId)pending.delete(nativeId);
      }
    }
    return {request,token};
  }
  /** Per-intent lock. Same lane serializes distinct intents without dropping them. */
  function createMerchantActions({feedback=()=>{}, token=()=>null}={}) {
    const active=new Set(), tails=new Map();
    async function run(key, task, lane) {
      if(active.has(key)){feedback('正在处理，请勿重复提交');return false;}
      active.add(key);const owner=token();
      feedback(lane&&tails.has(lane)?'已排队，正在等待上一项保存':'正在处理，请稍候');
      const prior=lane?tails.get(lane):null;
      const work=(async()=>{
        if(prior)await prior;
        if(token()!==owner)throw new Error('商家会话已变更，请重新操作');
        return await task();
      })();
      const tail=work.catch(()=>{});
      if(lane)tails.set(lane,tail);
      try{await work;return true;}
      catch(e){feedback(e.message||'请求失败');return false;}
      finally{active.delete(key);if(lane&&tails.get(lane)===tail)tails.delete(lane);}
    }
    return {run,busy:key=>active.has(key)};
  }
  global.HejiMerchant={createMerchantApi,createMerchantActions};
})(window);
