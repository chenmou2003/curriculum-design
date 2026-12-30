import React, { useEffect, lazy, Suspense } from 'react';
import AnimationView from './AnimationView.jsx';
import {claimMedia,releaseMedia,ownsMedia,canPlayMedia} from './animationPlayer.js';
import Icon from './Icon.jsx';
import Lucide from './Lucide.jsx';
import { GAMES } from './gameMeta.js';
// 游戏预览依赖全部引擎（~1400 行），懒加载：普通广告零成本，街机广告才拉取。
const GamePreview = lazy(() => import('./GameArcade.jsx').then((m) => ({ default: m.GamePreview })));

/**
 * 广告插屏：点商品先弹广告。
 * 右上角假关闭按钮：普通广告进入落地页（播放神曲视频，强制最大音量）；
 * 街机广告（good.game 存在）则进入对应小游戏，可实际游玩。
 * 左上角真关闭按钮：进入商品详情。
 * 广告弹窗与游戏期间循环播放《朋友的酒》，无静音功能；落地页由视频接管声音。
 */
export default function AdOverlay({ good, phase, onRealClose, onFakeClose, onLandingBack, benefitSub,benefitClaimed=false, suspendWine }) {
  useEffect(()=>{
    if(suspendWine || !['ad','game'].includes(phase))return;
    const owner={};const audio=new Audio('images/friend-wine.mp3');
    audio.loop=true;audio.volume=.85;
    let alive=true,attempt=0;
    const pause=()=>{++attempt;audio.pause();releaseMedia(owner);};
    async function start(){
      if(!alive||!canPlayMedia()||(ownsMedia(owner)&&!audio.paused))return;
      claimMedia(owner,pause);const ticket=++attempt;
      try{await audio.play();if(ticket===attempt&&(!alive||!canPlayMedia()||!ownsMedia(owner)))pause();}
      catch{if(alive&&ticket===attempt)releaseMedia(owner);}
    }
    function onPlaying(){if(!alive||!canPlayMedia()||!ownsMedia(owner))pause();}
    function hide(){if(document.hidden)pause();else start();}
    audio.addEventListener('playing',onPlaying);document.addEventListener('visibilitychange',hide);window.addEventListener('heji:nativepause',pause);window.addEventListener('heji:nativeresume',start);start();
    return()=>{alive=false;pause();audio.removeEventListener('playing',onPlaying);audio.removeAttribute('src');audio.load();document.removeEventListener('visibilitychange',hide);window.removeEventListener('heji:nativepause',pause);window.removeEventListener('heji:nativeresume',start);};
  },[phase,suspendWine]);

  if (!good) return null;

  return (
    <>
      {phase==='ad'&&<div className='admask show'>
        <div className="adpage">
          <div className="adtop">
            <button className="adFake" onClick={onFakeClose}><Icon name="i-x" /> 关闭</button>
            <span className="adtag">广告</span>
          </div>
          <div className="adhero">
            {good.game && phase === 'ad' ? (
              <>
                <div className="adgame">
                  <Suspense fallback={null}><GamePreview game={good.game} /></Suspense>
                  <span className="adgame-tag"><Lucide name="gamepad-2" size={12} />试玩中 · 点下方按钮直接开玩</span>
                </div>
                <h2>{(GAMES[good.game] || {}).name || '经典街机'} · 通关领福利</h2>
                <p>限时开放经典街机，玩一局立领专属补贴，下单再享立减</p>
              </>
            ) : (
              <>
                <img src={good.img} alt="" />
                <div className="addance">
                  <img src="images/friend-wine.png" alt="" />
                </div>
                <span className="adcloud">恭喜你被选中 · 专属福利</span>
                <h2>{good.nm.slice(0, 10)} · 专属福利</h2>
                <p>限时补贴，先到先得，下单立减，包邮到家</p>
              </>
            )}
            <div className="adprice">
              <small style={{ fontSize: 15 }}>¥</small>
              <b>{good.pr}</b>
              <s>¥{good.old || '99'}</s>
            </div>
            <button className="adcta" onClick={onFakeClose}>{good.game ? '立即开玩' : '立即领取福利'}</button>
            <div className="adfoot">{good.game ? '禾集 · 街机福利专场' : '禾集 · 好货低价 · 产地直发'}<br />广告期间循环播放《朋友的酒》</div>
          </div>
        </div>
        {/* 真关闭按钮：浮层外右上方，圆形高对比，点击进入商品详情 */}
        <button className="adReal" aria-label="关闭广告并查看商品" onClick={onRealClose}><Icon name="i-x" /></button>
      </div>}

      {phase==='landing'&&<div className='adland show'>
        <button type="button" className="land-top" onClick={onLandingBack}>返回</button>
        <div className="land-gif heji-animation"><AnimationView id="mv"/></div>
        <div className="land-title">{benefitClaimed?'恭喜领取成功！':'禾集专属福利'}</div>
        <div className="land-sub">{benefitSub || '领取状态尚未确认'}</div>
        <button className="land-back" onClick={onLandingBack}>返回禾集继续逛</button>
      </div>}
    </>
  );
}
