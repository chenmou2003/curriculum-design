// 题材种子库离线渲染：把 seed 组合渲染成静态 SVG 画廊 HTML，便于验收 / 出图
// 用法：node scripts/render-seeds.mjs [输出目录] [样片数量]
import { build } from 'esbuild';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const here = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(here, '..');
const outDir = path.resolve(process.argv[2] || path.join(webRoot, 'dist-seeds'));
const count = Number(process.argv[3] || 12);
const seeds = JSON.stringify(Array.from({ length: count }, (_, i) => i * 137 + 5));

mkdirSync(outDir, { recursive: true });

const q = (p) => JSON.stringify(p);
const entry = [
  "import React from 'react';",
  "import { renderToStaticMarkup } from 'react-dom/server';",
  "import SvgScene from " + q(path.join(webRoot, 'src/SvgScenes.jsx')) + ";",
  "import { pickTopic } from " + q(path.join(webRoot, 'src/topicSeeds.js')) + ";",
  "const seeds = " + seeds + ";",
  "const cells = seeds.map((s) => {",
  "  const t = pickTopic(s);",
  "  return '<figure><div class=shot>' + renderToStaticMarkup(React.createElement(SvgScene, { seed: s })) + '</div>'",
  "    + '<figcaption>' + t.title + '<small>' + t.bg.name + '</small></figcaption></figure>';",
  "}).join('');",
  "const css = 'body{margin:0;background:#111;display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:10px;font-family:-apple-system,PingFang SC,sans-serif}'",
  "  + 'figure{margin:0;background:#1b1b1b;border-radius:10px;overflow:hidden}'",
  "  + '.shot{aspect-ratio:9/16;background:#000}.shot svg{width:100%;height:100%;display:block}'",
  "  + 'figcaption{color:#fff;font-size:13px;padding:6px 8px;display:flex;justify-content:space-between}'",
  "  + 'figcaption small{color:#888}';",
  "process.stdout.write('<!doctype html><meta charset=utf-8><style>' + css + '</style>' + cells);",
].join("\n");

const res = await build({
  stdin: { contents: entry, resolveDir: webRoot, loader: 'jsx' },
  bundle: true,
  write: false,
  platform: 'node',
  format: 'cjs',
  jsx: 'automatic',
  logLevel: 'error',
});

const out = execFileSync(process.execPath, ['-e', res.outputFiles[0].text], { encoding: 'utf8', cwd: webRoot, maxBuffer: 64 * 1024 * 1024 });
const file = path.join(outDir, 'seeds.html');
writeFileSync(file, out);
console.log('written: ' + file + ' (' + out.length + ' bytes)');
