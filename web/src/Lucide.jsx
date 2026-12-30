// lucide 线性图标：与商家端 merchant.html 共用同一套图标库（web/public/lucide.min.js）。
// lucide.min.js 为 UMD 全局脚本，暴露 window.lucide.icons；每个图标是 [标签, 属性] 数组。
// 这里在 React 中直接渲染为 SVG 子元素，避免依赖 lucide.createIcons() 的 DOM 扫描。
import { useMemo } from 'react';

const ATTR_MAP = {
  'stroke-width': 'strokeWidth',
  'stroke-linecap': 'strokeLinecap',
  'stroke-linejoin': 'strokeLinejoin',
  'fill-rule': 'fillRule',
  'clip-rule': 'clipRule',
  'stroke-dasharray': 'strokeDasharray',
  'stroke-dashoffset': 'strokeDashoffset',
};

function toReactAttrs(attrs) {
  const out = {};
  Object.keys(attrs || {}).forEach((k) => {
    const key = ATTR_MAP[k] || k;
    out[key] = attrs[k];
  });
  return out;
}

export default function Lucide({ name, size = 20, className = '', strokeWidth = 2, style }) {
  const nodes = useMemo(() => {
    const lib = typeof window !== 'undefined' ? window.lucide : null;
    if (!lib || !lib.icons) return null;
    const key = name
      .split('-')
      .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
      .join('');
    return lib.icons[key] || lib.icons[name] || null;
  }, [name]);

  if (!nodes) {
    // 图标库未就绪时退化为占位块，避免出现空洞或异常排版
    return <span className={`lc-fallback ${className}`} style={{ width: size, height: size, ...style }} aria-hidden="true" />;
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`lc ${className}`}
      style={style}
      aria-hidden="true"
    >
      {nodes.map(([tag, attrs], i) => {
        const T = tag;
        return <T key={i} {...toReactAttrs(attrs)} />;
      })}
    </svg>
  );
}
