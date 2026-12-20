// Run after compiling weatherParticles.ts to CommonJS; argument is compiled file path.
const assert = require('node:assert/strict');
const {startWeather} = require(process.argv[2]);
let frames=new Map(),seq=0,paint=0,clears=0;
const docEvents=new EventTarget(), reduced=new EventTarget();
reduced.matches=false;
global.document=Object.assign(docEvents,{hidden:false,body:{dataset:{motion:'off'}}});
global.window={matchMedia:()=>reduced};
Object.defineProperty(global,'navigator',{value:{hardwareConcurrency:4},configurable:true});
global.requestAnimationFrame=fn=>{frames.set(++seq,fn);return seq;};
global.cancelAnimationFrame=id=>frames.delete(id);
const ctx={clearRect(){clears++},beginPath(){},ellipse(){},fill(){paint++},moveTo(){},lineTo(){},stroke(){paint++}};
const canvas={width:0,height:0,clientWidth:1600,clientHeight:900,getContext:()=>ctx};
function step(t){const current=[...frames.values()];frames.clear();current.forEach(fn=>fn(t));}
function visibility(hidden){document.hidden=hidden;document.dispatchEvent(new Event('visibilitychange'));}
let dispose=startWeather(canvas,'snow',true,'auto');
assert.equal(frames.size,1);step(100);assert.equal(paint,10);assert.equal(canvas.width,900);
// Global interface motion and unrelated preference changes cannot suppress weather.
document.body.dataset.motion='full';step(200);assert.equal(paint,20);
document.body.dataset.motion='off';step(300);assert.equal(paint,30);
visibility(true);assert.equal(frames.size,0);visibility(false);assert.equal(frames.size,1);step(400);assert.equal(paint,40);
reduced.matches=true;reduced.dispatchEvent(new Event('change'));assert.equal(frames.size,0);
reduced.matches=false;reduced.dispatchEvent(new Event('change'));assert.equal(frames.size,1);
dispose();assert.equal(frames.size,0);
// Changing weather or quality cleans up the old loop and starts exactly one new loop.
dispose=startWeather(canvas,'rain',true,'max');step(500);assert.equal(paint,80);assert.equal(frames.size,1);dispose();
for(const [weather,enabled,quality] of [['snow',false,'max'],['rain',true,'off'],['sun',true,'max']]){dispose=startWeather(canvas,weather,enabled,quality);assert.equal(frames.size,0);dispose();}
// Manual quality is an explicit opt-in even when OS reduced-motion is enabled.
reduced.matches=true;dispose=startWeather(canvas,'rain',true,'eco');step(600);assert.equal(paint,90);dispose();assert.equal(frames.size,0);
console.log('PASS: snow/rain, independent UI motion, visibility, reduced motion, quality, disable and cleanup.');
