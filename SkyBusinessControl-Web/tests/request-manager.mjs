import assert from 'node:assert/strict';
import {RequestManager,isRead} from '../src/requestManager.ts';
const tick=()=>new Promise(r=>setTimeout(r,0));
const response=(obj={ok:true},status=200)=>new Response(JSON.stringify(obj),{status});
function delayed(){
 const calls=[];
 const fetch=(url,opts)=>new Promise((resolve,reject)=>{
  const call={url,opts,resolve:(value={ok:true})=>resolve(response(value)),reject};calls.push(call);
  const abort=()=>reject(new DOMException('aborted','AbortError'));opts.signal.addEventListener('abort',abort,{once:true});
 });
 return {calls,fetch};
}
for(const [p,b] of [['logout',{}],['browser-login',{}],['manual-sync',{}],['ui-state',{uid:'1',changes:{}}],['records',{action:'save'}],['business-workspace',{page:'products',action:'set'}],['order-save',{}],['business-rules',{action:'save'}],['approval',{}]])assert.equal(isRead(p,b),false,p);
assert.equal(isRead('business-workspace',{page:'funnel',action:'batch'}),true);
{
 const f=delayed(),m=new RequestManager(f.fetch,()=>2);
 const a=new AbortController(),b=new AbortController();
 const p=m.api('bank',{a:1,b:2},a.signal),q=m.api('bank',{b:2,a:1},b.signal);
 assert.equal(f.calls.length,1);a.abort();await assert.rejects(p,{name:'AbortError'});assert.equal(f.calls[0].opts.signal.aborted,false);
 f.calls[0].resolve({ok:1});assert.deepEqual(await q,{ok:1});
 const r=m.api('bank',{a:1,b:2});assert.equal(f.calls.length,2);f.calls[1].resolve();await r;
}
{
 const f=delayed(),m=new RequestManager(f.fetch,()=>2);
 const a=m.api('bank'),b=m.api('statement',{account:'x'}),c=new AbortController(),d=m.api('metrika-report',{report:'trend'},c.signal),e=m.api('resume'),e2=m.api('resume');
 assert.equal(f.calls.length,3);assert.equal(f.calls[2].url,'/api/resume');assert.equal(m.snapshot().queued,1);
 c.abort();await assert.rejects(d,{name:'AbortError'});assert.equal(m.snapshot().queued,0);
 for(const call of f.calls)call.resolve();await Promise.all([a,b,e,e2]);assert.equal(f.calls.length,3);
}
{
 const f=delayed(),m=new RequestManager(f.fetch,()=>1);
 const a=m.api('bank'),b=m.api('bank',{id:2});const all=Promise.allSettled([a,b]);
 m.clear();const r=await all;assert(r.every(x=>x.status==='rejected'&&x.reason.name==='AbortError'));assert.equal(f.calls.length,1);
 await tick();const next=m.api('bank');assert.equal(f.calls.length,2);f.calls[1].resolve();await next;
}
{
 let n=0;const m=new RequestManager(async()=>response({},++n===1?503:200));await m.api('bank');assert.equal(n,2);
 n=0;const bad=new RequestManager(async()=>{n++;return response({error:'denied'},403)});await assert.rejects(bad.api('bank'),{status:403});assert.equal(n,1);
 n=0;const mutation=new RequestManager(async()=>{n++;return response({},503)});await assert.rejects(mutation.api('order-save'),{status:503});assert.equal(n,1);
 n=0;const auth=new RequestManager(async()=>{n++;return response({},502)});await assert.rejects(auth.api('resume'),{status:502});assert.equal(n,1);
}
console.log('Request manager: dedup, cancellation, queue, auth priority, session clear, read retry and mutation safety passed');
