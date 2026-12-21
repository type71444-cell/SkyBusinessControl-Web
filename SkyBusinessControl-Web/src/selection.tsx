import React,{createContext,useContext,useEffect,useMemo,useState,useCallback,useSyncExternalStore} from 'react';
type API=(path:string,body?:any)=>Promise<any>;
type Values=Record<string,any>;
type Snapshot={values:Values;ready:boolean;loaded:boolean;status:string};
type Update<T>=T|((old:T)=>T);
const empty:Snapshot={values:{},ready:true,loaded:true,status:''};
const noop=()=>()=>{};
const emptySnapshot=()=>empty;
export class SelectionStore{
 private snapshot:Snapshot={values:{},ready:false,loaded:false,status:'Загрузка настроек…'};
 private listeners=new Set<()=>void>();private pending:Values={};private inFlight:Values={};private timer:ReturnType<typeof setTimeout>|undefined;private running:Promise<void>|undefined;
 private hiddenSent="";private loading=false;private revision=0;private client=crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');private active=true;
 constructor(readonly uid:string,private api:API){}
 subscribe=(fn:()=>void)=>{this.listeners.add(fn);return()=>{this.listeners.delete(fn)}};
 getSnapshot=()=>this.snapshot;
 private emit(p:Partial<Snapshot>){this.snapshot={...this.snapshot,...p};this.listeners.forEach(f=>f())}
 async load(){if(this.loading)return;this.loading=true;this.active=true;try{const r=await this.api('ui-state',{uid:this.uid});if(this.active)this.emit({values:{...r.values,...this.snapshot.values},ready:true,loaded:true,status:'Синхронизировано'})}catch{if(this.active)this.emit({ready:true,status:'Настройки не загружены; повторите при подключении'})}finally{this.loading=false}}
 set<T>(key:string,update:Update<T>,fallback:T){const old=Object.hasOwn(this.snapshot.values,key)?this.snapshot.values[key]:fallback;const v=typeof update==='function'?(update as (x:T)=>T)(old):update;if(JSON.stringify(v)===JSON.stringify(old))return;this.pending[key]=v;this.hiddenSent="";this.emit({values:{...this.snapshot.values,[key]:v},status:'Сохранение настроек…'});clearTimeout(this.timer);this.timer=setTimeout(()=>void this.flush(),700)}
 flush=():Promise<void>=>{
  clearTimeout(this.timer);if(this.running)return this.running;if(!Object.keys(this.pending).length)return Promise.resolve();
  const changes=this.pending;this.pending={};this.inFlight=changes;let failed=false;const revision=++this.revision;
  const send=async(batch:Values):Promise<void>=>{
   // Avoid exceeding the Pages proxy's 16 KiB body limit during rapid edits.
   const entries=Object.entries(batch);
   if(entries.length>1&&new TextEncoder().encode(JSON.stringify({uid:this.uid,client:this.client,revision,changes:batch})).length>16000){const half=Math.ceil(entries.length/2);await send(Object.fromEntries(entries.slice(0,half)));await send(Object.fromEntries(entries.slice(half)));return}
   if(!this.active){failed=true;return}
   try{await this.api('ui-state',{uid:this.uid,client:this.client,revision,changes:batch})}catch(e:any){
   const permanent=e?.status===400||e?.status===403||e?.status===413;
   if(permanent&&this.active&&Object.keys(batch).length>1){for(const [k,v] of Object.entries(batch))await send({[k]:v});return}
   failed=true;if(!permanent)this.pending={...batch,...this.pending};
  }};
  this.running=send(changes).then(()=>{if(this.active)this.emit({status:failed?'Настройки не сохранены; проверьте доступ или подключение':'Настройки сохранены'})}).finally(()=>{this.running=undefined;this.inFlight={};if(!failed&&Object.keys(this.pending).length&&this.active){clearTimeout(this.timer);this.timer=setTimeout(()=>void this.flush(),700)}});return this.running
 }
 drain=async()=>{const deadline=Date.now()+1500;while(Date.now()<deadline&&(this.running||Object.keys(this.pending).length)){await Promise.race([this.flush(),new Promise(r=>setTimeout(r,1500))]);if(this.snapshot.status.includes('не сохранены'))break}}
 keepalive=()=>{const changes={...this.inFlight,...this.pending};if(!Object.keys(changes).length)return;const signature=JSON.stringify(changes);if(signature===this.hiddenSent)return;const body=JSON.stringify({uid:this.uid,client:this.client,revision:++this.revision,changes});if(new TextEncoder().encode(body).length<=16384){this.hiddenSent=signature;void fetch('/api/ui-state',{method:'POST',headers:{'Content-Type':'application/json'},body,keepalive:true}).then(r=>{if(!r.ok)this.hiddenSent=""}).catch(()=>{this.hiddenSent=""})}}
 dispose=()=>{this.active=false;clearTimeout(this.timer)}
}
export const SelectionContext=createContext<SelectionStore|null>(null);
export const PageSelectionContext=createContext('home');
export function useSelectionSession(uid:string|undefined,api:API){const store=useMemo(()=>uid?new SelectionStore(String(uid),api):null,[uid,api]);useEffect(()=>{if(!store)return;void store.load();const retry=()=>{if(document.hidden)return;if(!store.getSnapshot().loaded)void store.load();void store.flush()};const hide=()=>{if(document.visibilityState==='hidden')store.keepalive()};const retryTimer=setInterval(retry,15000);window.addEventListener('online',retry);window.addEventListener('focus',retry);window.addEventListener('pagehide',store.keepalive);document.addEventListener('visibilitychange',hide);return()=>{clearInterval(retryTimer);store.keepalive();store.dispose();window.removeEventListener('online',retry);window.removeEventListener('focus',retry);window.removeEventListener('pagehide',store.keepalive);document.removeEventListener('visibilitychange',hide)}},[store]);return store}
export function useSelectionSnapshot(store:SelectionStore|null){return useSyncExternalStore(store?.subscribe||noop,store?.getSnapshot||emptySnapshot,store?.getSnapshot||emptySnapshot)}
export function useStoredValue<T>(store:SelectionStore|null,key:string|undefined,initial:T|(()=>T),guest?:T|(()=>T)){
 const [local,L]=useState(guest===undefined?initial:guest),[fallback]=useState(initial);const state=useSelectionSnapshot(store);
 const value=store&&key?(Object.hasOwn(state.values,key)?state.values[key] as T:fallback):local;
 const set=useCallback((v:Update<T>)=>{if(store&&key)store.set(key,v,fallback);else L(v)},[store,key,fallback]);
 return [value,set] as const;
}
export function useSelection<T>(key:string|undefined,initial:T|(()=>T)){return useStoredValue(useContext(SelectionContext),key,initial)}
export function usePageSelection(){return useContext(PageSelectionContext)}
export function tableKey(page:string,headers:unknown[]){let h=2166136261;for(const c of JSON.stringify(headers)){h=Math.imul(h^c.charCodeAt(0),16777619)}return 'table.'+page+'.'+(h>>>0).toString(16).padStart(8,'0')}
