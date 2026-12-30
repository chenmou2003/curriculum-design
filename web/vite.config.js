import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import {verifiedRuntimeAssets} from './runtimeAssetManifest.js';

// 后端地址：本地开发时 Vite 代理 /api 与 /photo 到 Rust 服务。
const backend = process.env.HEJI_BACKEND || 'http://127.0.0.1:8765';
// 资源基路径：默认 '/'（网页版）；安卓构建时设 HEJI_BASE=./ 使资源相对加载，
// 以便 WebView 通过 file:///android_asset/ 加载（见 android-app/README）。
const base = process.env.HEJI_BASE || '/';

// 静态资源唯一真源为 web/public；只链接明确运行资源，不打入参考、审计或工具。
function linkPublicAssets() {
  let buildOutput,publicSource;
  return {
    name:'heji-link-public-assets',
    configResolved(config){
      buildOutput=path.resolve(config.root,config.build.outDir);
      publicSource=path.resolve(config.root,'public');
    },
    closeBundle(){
      const entries=verifiedRuntimeAssets(publicSource);
      for(const {relative,source} of entries){
        const destination=path.join(buildOutput,relative);
        fs.mkdirSync(path.dirname(destination),{recursive:true});
        fs.symlinkSync(path.relative(path.dirname(destination),source),destination);
      }
    }
  };
}

export default defineConfig(({ command }) => ({
  base,
  plugins: [react(), ...(command === 'build' ? [linkPublicAssets()] : [])],
  publicDir: command === 'build' ? false : 'public',
  server: {
    host: '127.0.0.1',
    port: 5173,
    proxy: {
      '/api': { target: backend, changeOrigin: true },
      '/photo': { target: backend, changeOrigin: true },
      '/health': { target: backend, changeOrigin: true },
    },
  },
  build: { outDir: 'dist', emptyOutDir: true },
}));
