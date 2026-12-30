import React from 'react';

// 使用内联 SVG sprite 中的符号
export default function Icon({ name, className = 'ic' }) {
  return (
    <svg className={className} aria-hidden="true">
      <use href={`#${name}`} />
    </svg>
  );
}
