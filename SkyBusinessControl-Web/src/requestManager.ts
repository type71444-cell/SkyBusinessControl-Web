// Every endpoint uses POST. Only explicitly identified reads may share/retry requests.
export type Api=(path:string,body?:any,signal?:AbortSignal)=>Promise<any>;
type Job={key:string,path:string,body:any,controller:AbortController,subscribers:number,started:boolean,control:boolean,created:number,promise:Promise<any>,resolve:(v:any)=>void,reject:(e:any)=>void};
const reads=new Set(['bank','statement','reconciliation','metrika-report','goal-report','payment-monitor','order-center','workspace-utm','integration-health','monitoring','sessions','users','notification-history','audit-history','web-weather','payment']);
export function isRead(path:string,body:any={}):boolean{
 const action=body?.action;
 if(path==='resume')return Object.keys(body||{}).length===0;
 if(path==='ui-state')return Object.keys(body||{}).every(k=>k==='uid');
 if(path==='business-workspace')return ['calendar','marketing','products','players','funnel'].includes(body?.page)&&(action===undefined||action==='list'||(body.page==='funnel'&&['catalog','batch'].includes(action)));
 if(path==='site-diagnostics')return action===undefined||action==='status';
 if(path==='records'||path==='business-rules')return action===undefined||action==='list';
 return reads.has(path);
}
function canonical(v:any):any{if(Array.isArray(v))return v.map(canonical);if(v&&typeof v==='object')return Object.fromEntries(Object.keys(v).sort().filter(k=>v[k]!==undefined).map(k=>[k,canonical(v[k])]));return v}
function aborted(){return new DOMException('Запрос отменён','AbortError')}
const controlPath=(path:string)=>path==='resume'||path==='ui-state';
const longPath=(path:string,body:any)=>path==='metrika-report'||path==='business-workspace'&&body?.action==='batch';
const transient=(e:any)=>e?.status===502||e?.status===503||e?.status===504||e instanceof TypeError;
const metrics={completed:0,failed:0,cancelled:0,shared:0,retried:0,queueMs:0,networkMs:0};
export class RequestManager{
 private jobs=new Map<string,Job>();private queue:Job[]=[];private active=0;private controlActive=0;
 constructor(private transport:typeof fetch=(...args)=>fetch(...args),private capacity=()=>{const c=(globalThis.navigator as any)?.connection;return c?.saveData||['slow-2g','2g','3g'].includes(c?.effectiveType)?2:4}){}
 snapshot(){return {...metrics,queued:this.queue.length,active:this.active+this.controlActive,limit:this.capacity()}}
 clear(){for(const job of [...this.jobs.values()])this.cancel(job);this.queue=[];this.pump()}
 private cancel(job:Job){job.controller.abort();if(this.jobs.get(job.key)===job)this.jobs.delete(job.key);if(!job.started){this.queue=this.queue.filter(j=>j!==job);job.reject(aborted());metrics.cancelled++}}
 private async request(path:string,body:any,signal?:AbortSignal,read=false){
  const timeout=longPath(path,body)?90000:45000;
  const started=performance.now();const controller=new AbortController();
  const abort=()=>controller.abort();signal?.addEventListener('abort',abort,{once:true});if(signal?.aborted)abort();
  const timer=setTimeout(abort,timeout);
  try{
   for(let attempt=0;;attempt++){
    try{
     if(controller.signal.aborted)throw aborted();
     const r=await this.transport('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:controller.signal,cache:'no-store',credentials:'same-origin'});
     let j:any;try{j=await r.json()}catch{throw Object.assign(Error('Сервис вернул некорректный ответ'),{status:r.status})}
     if(!r.ok)throw Object.assign(Error(j.error==='denied'?'Доступ запрещён или сессия завершена':j.error||`Ошибка HTTP ${r.status}`),{status:r.status});
     if(controller.signal.aborted)throw aborted();
     return j;
    }catch(e:any){
     if(controller.signal.aborted)throw signal?.aborted?aborted():Error('Сервис не ответил вовремя. Повторите запрос.');
     // No replay of mutations, authentication, rate-limit errors, or expensive batches.
     if(!read||controlPath(path)||longPath(path,body)||attempt||!transient(e)||performance.now()-started>timeout-10000)throw e;
     metrics.retried++;await new Promise(r=>setTimeout(r,400+Math.random()*250));
    }
   }
  }finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);metrics.networkMs+=Math.round(performance.now()-started)}
 }
 api:Api=(path,body={},signal)=>{
  if(signal?.aborted)return Promise.reject(aborted());
  if(!isRead(path,body))return this.request(path,body,signal,false);
  const key=path+':'+JSON.stringify(canonical(path==='payment-monitor'?{page:'robokassa',...body}:body));let job=this.jobs.get(key);
  if(job)metrics.shared++;
  else{
   if(this.queue.length>=100)return Promise.reject(Error('Очередь запросов заполнена. Повторите позже.'));
   let resolve!:(v:any)=>void,reject!:(e:any)=>void;const promise=new Promise<any>((a,b)=>{resolve=a;reject=b});
   job={key,path,body,controller:new AbortController(),subscribers:0,started:false,control:controlPath(path),created:performance.now(),promise,resolve,reject};
   this.jobs.set(key,job);this.queue.push(job);
  }
  const j=job;j.subscribers++;
  const result=new Promise<any>((resolve,reject)=>{
   let done=false;const finish=()=>{if(done)return false;done=true;signal?.removeEventListener('abort',cancel);j.subscribers--;return true};
   const cancel=()=>{if(finish()){reject(aborted());if(!j.subscribers)this.cancel(j)}};
   signal?.addEventListener('abort',cancel,{once:true});
   j.promise.then(v=>{if(finish())resolve(v)},e=>{if(finish())reject(e)});
   if(signal?.aborted)cancel();
  });
  this.pump();return result;
 }
 private pump(){
  for(let i=0;i<this.queue.length;){
   const j=this.queue[i];if(j.control?this.controlActive>=1:this.active>=this.capacity()){i++;continue}
   this.queue.splice(i,1);j.started=true;if(j.control)this.controlActive++;else this.active++;
   metrics.queueMs+=Math.round(performance.now()-j.created);
   this.request(j.path,j.body,j.controller.signal,true).then(v=>{if(this.jobs.get(j.key)===j)this.jobs.delete(j.key);metrics.completed++;j.resolve(v)},e=>{if(this.jobs.get(j.key)===j)this.jobs.delete(j.key);if(j.controller.signal.aborted)metrics.cancelled++;else metrics.failed++;j.reject(e)}).finally(()=>{
    if(this.jobs.get(j.key)===j)this.jobs.delete(j.key);if(j.control)this.controlActive--;else this.active--;this.pump();
   });
  }
 }
}
export const requestManager=new RequestManager();
export const api=requestManager.api;
