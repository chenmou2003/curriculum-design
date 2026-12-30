import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import App from './App.jsx';
import './reference-layout.css';
import sprite from './sprite.html?raw';

// 内联原 App 的 SVG 图标符号，保证图标与截图版本一致
const spriteHost = document.createElement('div');
spriteHost.innerHTML = sprite;
document.body.insertBefore(spriteHost.firstElementChild, document.body.firstChild);

createRoot(document.getElementById('root')).render(<App />);
