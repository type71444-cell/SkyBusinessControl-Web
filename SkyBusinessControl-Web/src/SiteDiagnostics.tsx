import React,{useState,useEffect,useRef} from 'react';
import {useQuery} from '@tanstack/react-query';
import {api} from './requestManager';
import {useSelection} from './selection';
import {formatTimestampMs} from './dates';
import {usePrivacy,HiddenData} from './Privacy';

const Graph=React.lazy(()=>import('./Graph'));
const states:Record<string,string>={ok:'Работает',failed:'Ошибка',unknown:'Не подтверждено',dns:'Ошибка DNS',tls:'Ошибка TLS',timeout:'Тайм-аут',http:'Ошибка HTTP',content:'Неожиданный ответ',connection:'Ошибка соединения',redirect:'Перенаправление вне проверки',limit:'Превышен лимит'};
const names:Record<string,string>={html:'HTML',js:'JavaScript',css:'CSS',health:'Проверка backend'};
const label=(state:string)=>states[state]||'Не подтверждено';
function HistoryGraph({site,days,now}:{site:any;days:number;now:number}){
 const [open,O]=useState(false);
 const step=days===1?3600000:86400000;
 const start=Math.floor((now-days*86400000+10800000)/step)*step-10800000;
 const end=Math.floor((now+10800000)/step)*step-10800000;
 const buckets=Array.from({length:Math.floor((end-start)/step)+1},(_,i)=>start+i*step);
 const points=new Map<number,any>((site.points||[]).map((x:any)=>[x.at,x]));
 return <><button onClick={()=>O(v=>!v)}>{open?'Скрыть график':'График времени ответа'}</button>{open&&<React.Suspense fallback={<p>Загрузка графика…</p>}><Graph kind="line" labels={buckets.map(formatTimestampMs)} series={[{name:'Среднее время, мс',values:buckets.map(k=>points.get(k)?.averageMs??null)}]}/></React.Suspense>}</>
}
type BrowserCheck={name:string;state:string;ms:number;http?:number;bytes?:number};
async function browserProbe(path:string,kind:string,signal:AbortSignal):Promise<{check:BrowserCheck;html?:string}>{
 const start=performance.now(),name=names[kind]||kind,done=(state:string,http?:number,bytes?:number)=>({name,state,http,bytes,ms:Math.round(performance.now()-start)});
 const controller=new AbortController(),cancel=()=>controller.abort();signal.addEventListener('abort',cancel,{once:true});if(signal.aborted)cancel();const timeout=setTimeout(cancel,10000);
 try{
  const r=await fetch(path,{cache:'no-store',credentials:'omit',redirect:'error',signal:controller.signal});
  if(!r.ok)return {check:done('http',r.status)};
  const reader=r.body?.getReader();if(!reader)return {check:done('content',r.status)};
  const chunks:Uint8Array[]=[];let size=0;const max=kind==='health'?16384:2097152;
  for(;;){const part=await reader.read();if(part.done)break;size+=part.value.length;if(size>max){await reader.cancel();return {check:done('limit',r.status,size)}}chunks.push(part.value);}
  const raw=new Uint8Array(size);let offset=0;for(const part of chunks){raw.set(part,offset);offset+=part.length;}
  const type=r.headers.get('Content-Type')?.toLowerCase()||'',html=new TextDecoder().decode(raw);
  let valid=!!size;
  if(kind==='health'){try{valid=valid&&type.includes('json')&&JSON.parse(html).status==='ok'}catch{valid=false}}
  else if(kind==='html')valid=valid&&type.includes('text/html')&&/<(?:html|!doctype\s+html)\b/i.test(html);
  else if(kind==='js')valid=valid&&/javascript|ecmascript/.test(type);
  else if(kind==='css')valid=valid&&type.includes('text/css');
  return {check:done(valid?'ok':'content',r.status,size),html:kind==='html'&&valid?html:undefined};
 }catch{return {check:done(controller.signal.aborted?'timeout':'unknown')}}
 finally{clearTimeout(timeout);signal.removeEventListener('abort',cancel)}
}
export default function SiteDiagnostics(){
 const privacy=usePrivacy(),[days,D]=useSelection<number>('monitoring.sites.days',1);
 const period=[1,7,30,90].includes(days)?days:1;
 const q=useQuery({queryKey:['site-diagnostics',period],queryFn:({signal})=>api('site-diagnostics',{days:period},signal),enabled:!privacy,refetchInterval:privacy?false:60000});
 const [refreshing,R]=useState(false),[error,E]=useState(''),[browser,B]=useState<BrowserCheck[]>([]),[browserAt,T]=useState(0),[busy,S]=useState(false);
 const control=useRef<AbortController|null>(null);
 useEffect(()=>()=>control.current?.abort(),[]);
 async function refresh(){R(true);E('');try{await api('site-diagnostics',{days:period,action:'refresh'});await q.refetch()}catch(e:any){E(e.message||'Запрос не выполнен')}finally{R(false)}}
 async function checkBrowser(){
  control.current?.abort();const c=new AbortController();control.current=c;B([]);S(true);
  try{const [root,health]=await Promise.all([browserProbe('/','html',c.signal),browserProbe('/health','health',c.signal)]);
   const checks=[root.check,health.check];
   if(root.html){const doc=new DOMParser().parseFromString(root.html,'text/html');
    for(const [selector,attr,kind] of [['script[src]','src','js'],['link[rel="stylesheet"][href]','href','css']]){
     for(const tag of Array.from(doc.querySelectorAll(selector))){let u:URL;try{u=new URL(tag.getAttribute(attr)||'',location.origin)}catch{continue}
      if(u.origin!==location.origin||u.search||!u.pathname.toLowerCase().endsWith('.'+kind))continue;
      const result=await browserProbe(u.pathname,kind,c.signal);checks.push(result.check);break;
     }
    }
   }
   if(!c.signal.aborted){B(checks);T(Date.now())}
  }finally{if(!c.signal.aborted)S(false)}
 }
 if(privacy)return <section><h3>Доступность сайтов</h3><HiddenData label="Диагностика скрыта"/></section>;
 return <section><h3>Доступность сайтов</h3>
 <p>Наблюдение со стороны Velocity с заданным интервалом. Процент доступности рассчитан по завершённым измерениям, а не по непрерывному времени работы. Пропуски и неопределённые ответы не считаются успешными.</p>
 <div className="controls">{[[1,'24 часа'],[7,'7 дней'],[30,'30 дней'],[90,'90 дней']].map(([n,title])=><button key={n} aria-pressed={period===n} className={period===n?'period-active':''} onClick={()=>D(Number(n))}>{title}</button>)}<button disabled={refreshing||q.data?.checking} onClick={refresh}>Запросить проверку</button><button disabled={q.isFetching} onClick={()=>q.refetch()}>Обновить показания</button></div>
 <p>{q.isFetching?'Получение показаний…':q.data?.checking?'Проверка выполняется. Показаны последние завершённые результаты.':q.data?.enabled===false?'Мониторинг отключён':q.data?'Обновлено: '+formatTimestampMs(q.data.serverTime):'Нет показаний'}</p>
 {(q.error||error)&&<p className="error" role="alert">{error||String(q.error?.message||q.error)}</p>}
 {q.data?.storageError&&<p className="error">Ошибка чтения или сохранения истории. Данные могут быть неполными.</p>}
 {(q.data?.sites||[]).map((site:any)=>{const last=site.latest,old=last&&q.data.serverTime-last.at>Math.max(180000,(q.data.interval||60)*3000);return <section key={site.id}><h3>{site.title}</h3><a href={site.url} target="_blank" rel="noreferrer">{site.url}</a><div className="cards"><section>Текущий статус<h2>{!last?'Нет измерений':old?'Данные устарели':label(last.state)}</h2><small>{last?formatTimestampMs(last.at):'—'}</small></section><section>Доступность по измерениям<h2>{site.uptime==null?'—':Number(site.uptime).toFixed(2)+' %'}</h2><small>Успешных {site.ok} · ошибок {site.failed} · не определено {site.unknown}</small></section><section>Средняя длительность успешной проверки<h2>{site.averageMs==null?'—':site.averageMs+' мс'}</h2><small>Измерений: {site.total}</small></section></div>
 {last?.checks?.length>0&&<div style={{overflowX:'auto'}}><table><thead><tr><th>Последняя проверка</th><th>Статус</th><th>HTTP</th><th>Время</th><th>Размер</th></tr></thead><tbody>{last.checks.map((x:any,i:number)=><tr key={i}><td>{names[x.name]||x.name}</td><td>{label(x.state)}</td><td>{x.http||'—'}</td><td>{x.ms} мс</td><td>{x.bytes||'—'} Б</td></tr>)}</tbody></table></div>}
 <HistoryGraph site={site} days={period} now={q.data.serverTime}/><details><summary>История по {period===1?'часам':'дням'} ({site.points?.length||0})</summary><div style={{overflowX:'auto'}}><table><thead><tr><th>Дата / МСК</th><th>Успешно</th><th>Ошибки</th><th>Не определено</th><th>Среднее время</th></tr></thead><tbody>{[...(site.points||[])].reverse().map((x:any)=><tr key={x.at}><td>{formatTimestampMs(x.at)}</td><td>{x.ok}</td><td>{x.failed}</td><td>{x.total-x.ok-x.failed}</td><td>{x.averageMs==null?'—':x.averageMs+' мс'}</td></tr>)}</tbody></table></div></details>
 <details><summary>Последние серии ошибок ({site.incidents?.length||0}, до 30)</summary>{!site.incidents?.length?<p>Нет зафиксированных серий ошибок в выбранном периоде.</p>:<div style={{overflowX:'auto'}}><table><thead><tr><th>Первая ошибка</th><th>Последняя ошибка</th><th>Ошибок подряд</th><th>Статус</th></tr></thead><tbody>{site.incidents.map((x:any)=><tr key={x.first}><td>{formatTimestampMs(x.first)}</td><td>{formatTimestampMs(x.last)}</td><td>{x.samples}</td><td>{x.continuing&&!old?'Последнее измерение — ошибка':'Серия прервана или данные устарели'}</td></tr>)}</tbody></table></div>}</details></section>})}
 <section><h3>Проверка из текущего браузера</h3><button disabled={busy} onClick={checkBrowser}>{busy?'Проверяется…':'Проверить соединение и загрузку файлов'}</button>{browserAt>0&&<p>{formatTimestampMs(browserAt)}</p>}{browser.map((x,i)=><p key={i}>{x.name}: {label(x.state)} · {x.http?'HTTP '+x.http+' · ':''}{x.ms} мс</p>)}<p>Браузер проверяет только текущий домен без авторизационных данных. Магазин проверяется сервером: браузерная проверка другого домена недоступна из-за политики безопасности.</p><p>Вход, корзина, проведение оплаты и выдача товара не проверяются. Показания не представляют все регионы и провайдеров.</p></section></section>
}
