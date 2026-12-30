import test from 'node:test';
import assert from 'node:assert/strict';

test('#84 override preserves boundaries, measured PTS and two-hand interpolation; disabled/fault routes are original',async()=>{
  const keys=['window','document','Heji','OffscreenCanvas'];
  const saved=Object.fromEntries(keys.map(k=>[k,globalThis[k]]));
  const originalCalls=[];
  try{
    globalThis.window=undefined;globalThis.OffscreenCanvas=undefined;
    globalThis.Heji={cropCloseup:{draw(...args){originalCalls.push(args.slice(1));return 'legacy';}}};
    globalThis.document={createElement(){throw Error('test canvas fault');}};
    await import('../public/animations/c/src/data/shot84-anchors.js?shot84-test');
    await import('../public/animations/c/src/draw/shot84-stage.js?shot84-test');
    const H=globalThis.Heji,stage=H.shot84Stage;
    assert.deepEqual(H.shot84Anchors.frames.map(f=>f.t),[120.013,120.079,120.279,120.613,120.746]);
    assert.equal(H.shot84Anchors.cut.a,119.946);assert.equal(H.shot84Anchors.cut.b,120.813);
    assert.equal(stage.sampleGeometry(119.945),null);assert.ok(stage.sampleGeometry(119.946));
    assert.ok(stage.sampleGeometry(120.812));assert.equal(stage.sampleGeometry(120.813),null);assert.equal(stage.sampleGeometry(NaN),null);
    const a=stage.sampleGeometry(120.279),b=stage.sampleGeometry(120.746),mid=stage.sampleGeometry(120.4);
    assert.deepEqual(a.foreground.pts[0],[452,191]);assert.deepEqual(a.background.pts[0],[180,76]);
    assert.deepEqual(b.foreground.pts[0],[238,72]);assert.deepEqual(b.background.pts[0],[200,214]);
    assert.equal(mid.fa.t,120.279);assert.equal(mid.fb.t,120.613);assert.ok(mid.u>0&&mid.u<1);
    assert.equal(mid.foreground.pts.length,72);assert.equal(mid.background.pts.length,72);
    assert.ok([...mid.foreground.pts,...mid.background.pts].every(p=>p.length===2&&p.every(Number.isFinite)));
    assert.notDeepEqual(mid.foreground.pts,mid.background.pts,'two source-reconstructed palms stay separate objects');
    assert.equal(H.cropCloseup.draw({},3,1.2),'legacy');assert.equal(H.cropCloseup.draw({},84,120.813),'legacy');
    H.shot84StageOff=true;assert.equal(H.cropCloseup.draw({},84,120.279),'legacy');assert.equal(stage.status().fault,null);
    H.shot84StageOff=false;
    assert.equal(H.cropCloseup.draw({},84,120.279),'legacy');assert.match(stage.status().fault,/test canvas fault/);
    assert.equal(H.cropCloseup.draw({},84,120.746),'legacy');assert.equal(originalCalls.length,5);
  }finally{
    for(const [key,value] of Object.entries(saved)){if(value===undefined)delete globalThis[key];else globalThis[key]=value;}
  }
});
