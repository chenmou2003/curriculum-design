import React from 'react';

// 商品卡（点击先看广告，全部来自后端商品表）。
// 独立成文件：App 首屏列表用它，避免首屏被迫引入整个 SubViews 二级页集合。
export function GoodCard({ g, ctx, idx = 0 }) {
  const price = String(g.pr);
  return (
    <div className="good" onClick={() => ctx.openAd(g)}>
      <img src={g.img} alt="" />
      <div className="body">
        <div className="name">{g.nm}</div>
        <div className="tags">{(g.tags || []).map((t) => <span key={t}>{t}</span>)}</div>
        <div className="price">
          <small>¥</small>{price.split('.')[0]}
          {price.includes('.') ? <span className="f">.{price.split('.')[1]}</span> : ''}
          <s>¥{g.old}</s>
        </div>
        <div className="sold">
          <span>{idx < 2 ? <span className="flash">限时抢</span> : ''}{g.sold}</span>
          <span className="ptag">{g.stock > 0 ? '产地直发' : '暂时缺货'}</span>
        </div>
      </div>
    </div>
  );
}
