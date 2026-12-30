import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {runtimeAssetPaths,verifiedRuntimeAssets} from '../runtimeAssetManifest.js';
import {animations} from '../src/animationCatalog.js';
import {knowledgeVideos,buildRecommendationSeeds} from '../src/knowledgeCatalog.js';
const web=fileURLToPath(new URL('..',import.meta.url));
const read=p=>fs.readFileSync(path.join(web,p),'utf8');
test('explicit runtime manifest includes every catalog script and original local sound path, no unlisted development or reference files',()=>{
 const files=verifiedRuntimeAssets(path.join(web,'public')),actual=new Set(files.map(e=>e.relative));
 assert.equal(files.length,actual.size);
 for(const a of Object.values(animations)){
   for(const p of [...a.scripts,'audio/source.m4a'])assert.ok(actual.has('animations/'+a.key+'/'+p),p);
 }
 assert.ok(!actual.has('images/ad-video.mp4'));
 for(const file of ['animations/a/src/player.js','animations/c/src/core/player.js','animations/c/docs/README.md','animations/c/source-frames/1.jpg','images/reference.mp4','data/market.db','README.md'])assert.ok(!actual.has(file));
 assert.equal(files.filter(x=>x.relative.endsWith('/audio/source.m4a')).length,3);
 for(const p of ['lucide.min.js','merchant.html','merchant-api.js','images/friend-wine.mp3','images/friend-wine.png'])assert.ok(actual.has(p));
 const config=read('vite.config.js');
 assert.match(config,/const entries=verifiedRuntimeAssets\(publicSource\)/);assert.match(config,/fs\.symlinkSync\(path\.relative/);
 assert.doesNotMatch(config,/readdirSync\(srcDir/);
});
test('manifest fails closed on remote/path traversal/duplicate/missing catalog script, never permits arbitrary assets',()=>{
 const invalid=rel=>({...animations,mercedes:{...animations.mercedes,scripts:[rel]}});
 for(const bad of ['../reference.mp4','src/../../outside.js','https://example.invalid/a.js','src/reference.jpg','src/report.md','/src/core.js','src/x.js?remote=1']){
   assert.throws(()=>runtimeAssetPaths(invalid(bad)),/Invalid/);
 }
 assert.throws(()=>runtimeAssetPaths({...animations,mv:{...animations.mv,scripts:['src/a.js','src/a.js']}}),/duplicate/);
 assert.throws(()=>runtimeAssetPaths({mercedes:animations.mercedes}),/three/);
 assert.throws(()=>verifiedRuntimeAssets(path.join(web,'public'),invalid('src/definitely-missing-test-fixture.js')),/ENOENT/);
});
test('actual player URL function resolves all animation media and scripts inside bundled file URI and ordinary web root',()=>{
 const player=read('src/animationPlayer.js');
 const m=player.match(/const url = (.*?)\n/);assert.ok(m);
 for(const base of ['file:///android_asset/www/index.html','http://local.invalid/']){
   const resolver=vm.runInNewContext(m[1].replace(/;$/,''),{URL,document:{baseURI:base}});
   for(const a of Object.values(animations)){
     for(const rel of [...a.scripts,'audio/source.m4a']){
       const u=resolver(a,rel);assert.equal(u,new URL('animations/'+a.key+'/'+rel,base).href);
       if(base.startsWith('file:'))assert.ok(u.startsWith('file:///android_asset/www/animations/'));
     }
   }
 }
 assert.match(player,/new Audio\(\)/);assert.match(player,/audio\.src = url\(asset, 'audio\/source\.m4a'\)/);
 assert.match(player,/render\(audio\.currentTime\)/);
 assert.match(player,/audio\.playbackRate = 1/);
 assert.match(read('src/startup.js'),/createAnimation\('cadillac',stage/);
 assert.match(read('src/GameArcade.jsx'),/id="mercedes" reward/);
 assert.match(read('src/App.jsx'),/buildRecommendationSeeds\(knowledgeVideos,animations\)/);
 const feed=buildRecommendationSeeds(knowledgeVideos,animations);
 const intended=[...Object.values(animations).map(v=>v.seed),...knowledgeVideos.map(v=>v.seed)];
 assert.deepEqual([...feed].sort((a,b)=>a-b),[...intended].sort((a,b)=>a-b));
 assert.equal(new Set(feed).size,feed.length);
});
test('catalogued animation JS has no runtime network call or separate image/video/audio loader by direct API scan',()=>{
 const entries=verifiedRuntimeAssets(path.join(web,'public')).filter(e=>e.relative.startsWith('animations/')&&e.relative.endsWith('.js'));
 for(const {relative,source} of entries){
   const s=fs.readFileSync(source,'utf8');
   assert.doesNotMatch(s,/(?:\bfetch\s*\(|\bnew\s+(?:Image|Audio|XMLHttpRequest)\s*\(|\bimport\s*\(|\bcreateElement\s*\(\s*['"](?:video|audio|script|img)['"]\s*\))/,relative);
 }
});
