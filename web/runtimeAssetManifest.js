// Only explicitly used public resources enter a runtime build.
// Keep original references, audit files and standalone tools in source/workspace.
import {animations} from './src/animationCatalog.js';
import fs from 'node:fs';
import path from 'node:path';
const PRODUCT_IMAGE_IDS=[1,2,3,7,8,9,10,11,14,16,18,19];
const FIXED=[
  'lucide.min.js','merchant.html','merchant-api.js',
  ...PRODUCT_IMAGE_IDS.map(id=>'images/'+id+'.jpg'),
  'images/friend-wine.png','images/friend-wine.mp3','knowledge/audio/shared-original.m4a',
];
export function runtimeAssetPaths(catalog=animations){
  const result=new Set(FIXED),keys=new Set();
  for(const asset of Object.values(catalog)){
    if(!['a','b','c'].includes(asset.key)||keys.has(asset.key)||!Array.isArray(asset.scripts)||!asset.scripts.length)
      throw Error('Invalid animation catalog entry');
    keys.add(asset.key);
    const scripts=new Set();
    for(const rel of asset.scripts){
      // A catalog script must be local JS, not a path traversal or data/remote URL.
      if(typeof rel!=='string'||!/^src\/(?:[\w-]+\/)*[\w.-]+\.js$/.test(rel)||rel.split('/').some(p=>p==='.'||p==='..')||scripts.has(rel))
        throw Error('Invalid or duplicate animation asset: '+rel);
      scripts.add(rel);result.add('animations/'+asset.key+'/'+rel);
    }
    result.add('animations/'+asset.key+'/audio/source.m4a');
  }
  if(keys.size!==3)throw Error('All three animation entries are required');
  return [...result];
}
export function verifiedRuntimeAssets(publicDir,catalog=animations){
  const root=fs.realpathSync(publicDir);
  return runtimeAssetPaths(catalog).map(relative=>{
    const source=path.join(root,relative),stat=fs.lstatSync(source);
    if(!stat.isFile()||stat.size===0||fs.realpathSync(source)!==source)
      throw Error('Missing, linked or empty runtime asset: '+relative);
    return {relative,source,bytes:stat.size};
  });
}
