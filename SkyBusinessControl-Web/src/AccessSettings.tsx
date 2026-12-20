import {formatTimestampMs} from "./dates";
import React,{useState} from 'react';
import {catalog,contentFor,effectiveDraft} from './contentRights';
type Call=(path:string,body?:any)=>Promise<any>;
type User={id:string;role:string;login:string;permanent:string[];temporary:string[];until:number;effective:string[];content:string[];effectiveContent:string[]};
const sections:Record<string,Record<string,string>>={
 'Финансы':{balance:'Т-Бизнес',robokassa:'Robokassa',finance:'Финансовый центр',budget:'Бюджетирование',documents:'Документы',calendar:'Бизнес-календарь'},
 'Аналитика':{metrika:'Яндекс Метрика',products:'Аналитика товаров',funnel:'Воронка продаж',players:'Аналитика игроков',metrics:'Бизнес-показатели',dashboards:'Конструктор дашбордов'},
 'Маркетинг':{marketing:'Маркетинговый центр',promos:'Промокоды и акции'},
 'Управление':{crm:'CRM',orders:'Реестр заказов',tasks:'Управление задачами',risks:'Центр рисков'},
 'Система':{monitoring:'Мониторинг',sync:'Ручная синхронизация Robokassa (требуется доступ Robokassa)'}
};
export const roleNames:Record<string,string>={owner:'Владелец',admin:'Администратор',finance:'Финансы',analytics:'Аналитик',operator:'Оператор'};
const templates:Record<string,string[]>={
 admin:['robokassa','metrika','products','crm','orders','players','metrics','calendar','marketing','promos','tasks','risks','monitoring','sync'],
 finance:['balance','robokassa','finance','products','metrics','budget','calendar','documents','sync'],
 analytics:['metrika','marketing'],operator:['tasks']
};
const errorText=(e:unknown)=>e instanceof Error?e.message:'Запрос не выполнен';
export function AccessEditor({user,users,api,refresh}:{user:User;users:User[];api:Call;refresh:()=>void}){
 const [permanent,P]=useState(user.permanent||[]),[temporary,T]=useState(user.temporary||[]),[until,U]=useState(user.until||0);
 const [content,Content]=useState<string[]>(user.content||[]),[preview,Preview]=useState(false),[previewPage,PreviewPage]=useState('home');
 const [busy,B]=useState(false),[message,M]=useState(''),[source,S]=useState(''),[preset,R]=useState(user.role);
 const toggle=(xs:string[],key:string)=>xs.includes(key)?xs.filter(x=>x!==key):[...xs,key];
 const active=until>Date.now();const previewRights=effectiveDraft([...permanent,...(active?temporary:[])],content);
 const changed=JSON.stringify([...permanent].sort())!==JSON.stringify([...(user.permanent||[])].sort())||JSON.stringify([...temporary].sort())!==JSON.stringify([...(user.temporary||[])].sort())||until!==(user.until||0)||JSON.stringify([...content].sort())!==JSON.stringify([...(user.content||[])].sort());
 async function save(){
  if(temporary.length&&until<=Date.now()){M('Укажите будущий срок временного доступа');return}
  if(!confirm('Сохранить права? Активные сессии пользователя будут завершены.'))return;
  B(true);M('');
  try{await api('access-save',{id:user.id,permanent,temporary,until:temporary.length?until:0,content:content.filter(k=>k.startsWith('home.')||[...permanent,...temporary].includes(k.split('.')[0]))});M('Права сохранены');refresh()}catch(e){M(errorText(e))}finally{B(false)}
 }
 return <details className="access-editor"><summary>Управление доступом · {user.effective?.length||0} разрешений</summary>
  <div className="access-tools"><select aria-label="Шаблон прав" value={preset} onChange={e=>R(e.target.value)}>{Object.keys(templates).map(x=><option key={x} value={x}>{roleNames[x]}</option>)}</select><button disabled={busy} onClick={()=>{P([...templates[preset]]);T([]);U(0);Content(contentFor(templates[preset]))}}>Применить шаблон</button>
  <select value={source} aria-label="Копировать права пользователя" onChange={e=>S(e.target.value)}><option value="">Копировать права…</option>{users.filter(x=>x.id!==user.id&&x.role!=='owner').map(x=><option key={x.id} value={x.id}>{x.login||x.id}</option>)}</select><button disabled={!source||busy} onClick={()=>{const x=users.find(a=>a.id===source);if(x){P([...x.permanent]);T(x.until>Date.now()?[...x.temporary]:[]);U(x.until>Date.now()?x.until:0);Content([...x.content])}}}>Копировать</button></div>
  <p className="muted">Постоянные права действуют до изменения владельцем. Временные добавляются до указанного срока. Главная, собственная безопасность и персонализация доступны всем. Пользователи, настройки интеграций, правила и общий журнал уведомлений — только владелец.</p>
  <div className="access-grid">{Object.entries(sections).map(([group,items])=><fieldset key={group}><legend>{group}</legend>
  <div className="access-row access-head"><span>Раздел / вкладка</span><span>Пост.</span><span>Врем.</span></div>
  <div className="access-row"><button type="button" className="access-group" disabled={busy} onClick={()=>{const keys=Object.keys(items);P(keys.every(k=>permanent.includes(k))?permanent.filter(k=>!keys.includes(k)):[...new Set([...permanent,...keys])])}}>Выбрать / снять раздел</button><span/><span/></div>
  {Object.entries(items).map(([key,title])=><div className="access-row" key={key}><span>{title}</span><input aria-label={title+' — постоянно'} type="checkbox" checked={permanent.includes(key)} disabled={busy} onChange={()=>P(toggle(permanent,key))}/><input aria-label={title+' — временно'} type="checkbox" checked={temporary.includes(key)} disabled={busy} onChange={()=>{T(toggle(temporary,key));if(!active)U(Date.now()+24*3600000)}}/></div>)}</fieldset>)}</div>
  <h4>Содержимое вкладок</h4>
  <p className="muted">Отметьте разрешённые показатели, поля, отчёты и действия. Для новой вкладки выберите её содержимое явно. Если вкладка временная, её содержимое также перестанет быть доступным по истечении срока.</p>
  <div className="access-content-grid">{['home',...new Set([...permanent,...temporary])].filter(p=>catalog[p]).map(page=>{
   const title=page==='home'?'Главная':Object.values(sections).find(g=>g[page])?.[page]||page;const keys=Object.keys(catalog[page]).map(k=>page+'.'+k);
   return <details key={page} className="access-content"><summary>{title} · {keys.filter(k=>content.includes(k)).length}/{keys.length}</summary><button type="button" disabled={busy} onClick={()=>Content(old=>keys.every(k=>old.includes(k))?old.filter(k=>!keys.includes(k)):[...new Set([...old,...keys])])}>Выбрать / снять всё</button>
   {Object.entries(catalog[page]).map(([k,label])=><label key={k} className="access-content-row"><input type="checkbox" disabled={busy} checked={content.includes(page+'.'+k)} onChange={()=>Content(old=>toggle(old,page+'.'+k))}/>{label}</label>)}</details>
  })}</div>
  <p className="muted">Описание заказа может содержать цену, ник и товар; эти поля должны быть разрешены вместе. Ссылки на чеки и операции открывают внешние документы и требуют связанных прав. Средний чек доступен, если разрешены выручка и количество. График и таблица одной статистики используют одинаковые данные. Экспорт CSV — управление кнопкой; копирование доступных данных нельзя запретить.</p>
  <button type="button" onClick={()=>Preview(!preview)}>{preview?'Закрыть предпросмотр':'Предпросмотр конфигурации'}</button>
  {preview&&<section className="access-preview"><h4>Предпросмотр · {user.login||user.id}</h4><p>Предпросмотр структуры: разрешённые карточки и столбцы, без реальных значений и без входа в аккаунт пользователя.</p><div className="access-tools">{['home',...new Set([...permanent,...(until>Date.now()?temporary:[])])].map(p=><button type="button" className={previewPage===p?'active':''} key={p} onClick={()=>PreviewPage(p)}>{p==='home'?'Главная':Object.values(sections).find(g=>g[p])?.[p]||p}</button>)}</div>
  {(['home',...permanent,...(until>Date.now()?temporary:[])].includes(previewPage))?<><div className="access-preview-items">{Object.entries(catalog[previewPage]||{}).filter(([k])=>previewRights.has(previewPage+'.'+k)&&!['invoice','date','state','nickname','item','description','amount','method','term','receiptStatus','receiptLink','operationLink'].includes(k)).map(([k,label])=><div key={k}><small>{label}</small><p>—</p></div>)}</div>{['orders','crm','robokassa'].includes(previewPage)&&<div className="scroll"><table><thead><tr>{['invoice','date','state','nickname','item','description','term','amount','method','receiptStatus','operationLink'].filter(k=>previewRights.has(previewPage+'.'+k)).map(k=><th key={k}>{catalog[previewPage][k]}</th>)}</tr></thead><tbody><tr>{['invoice','date','state','nickname','item','description','term','amount','method','receiptStatus','operationLink'].filter(k=>previewRights.has(previewPage+'.'+k)).map(k=><td key={k}>—</td>)}</tr></tbody></table></div>}{!Object.keys(catalog[previewPage]||{}).some(k=>previewRights.has(previewPage+'.'+k))&&<p>Нет доступного содержимого.</p>}</>:<p>Вкладка недоступна.</p>}</section>}
  <div className="access-tools"><label>Временный доступ <select value="" onChange={e=>{if(e.target.value)U(Date.now()+Number(e.target.value)*3600000)}}><option value="">Выбрать срок</option>{[[1,'1 час'],[8,'8 часов'],[24,'1 день'],[168,'7 дней'],[720,'30 дней'],[2160,'90 дней']].map(([n,label])=><option key={n} value={Number(n)}>{label}</option>)}</select></label><span>{temporary.length&&active?'До '+formatTimestampMs(until):'Нет действующего срока'}</span><button disabled={busy} onClick={()=>{T([]);U(0)}}>Снять временные</button></div>
  <p className="muted">Реестр заказов и CRM показывают детали заказов и ссылки на чеки; финансовые показатели — только агрегаты. Редактирование и удаление записей остаются ограничены прежними правилами. Доступ к Telegram-группе отдельно не регулируется.</p>
  <button className="primary" disabled={busy||!changed} onClick={save}>{busy?'Сохранение…':'Сохранить права'}</button><p role="status">{message}</p>
 </details>
}
export function AccountPassword({api,logout,passwordSet}:{api:Call;logout:()=>void;passwordSet:boolean}){
 const [current,C]=useState(''),[pass,P]=useState(''),[confirm,F]=useState(''),[busy,B]=useState(false),[msg,M]=useState('');
 const ready=pass.length>=12&&pass===confirm&&current.length>=12;
 return <section><h3>Пароль для сайта</h3>{!passwordSet?<p>Пароль не установлен. Для первого пароля обратитесь к владельцу или воспользуйтесь восстановлением через Telegram после назначения логина.</p>:<form onSubmit={async e=>{e.preventDefault();if(!ready||busy)return;B(true);M('');try{await api('password-change',{current,password:pass});C('');P('');F('');logout()}catch(e){M(errorText(e))}finally{B(false)}}}>
 <label>Текущий пароль<input required type="password" autoComplete="current-password" minLength={12} maxLength={128} value={current} onChange={e=>C(e.target.value)}/></label>
 <label>Новый пароль<input required type="password" autoComplete="new-password" minLength={12} maxLength={128} value={pass} onChange={e=>P(e.target.value)}/></label>
 <label>Повторите пароль<input required type="password" autoComplete="new-password" minLength={12} maxLength={128} value={confirm} onChange={e=>F(e.target.value)}/></label>
 <p className="muted">После изменения потребуется заново войти на всех устройствах.</p>
 <button disabled={!ready||busy}>Изменить пароль</button><p role="status">{msg}</p></form>}</section>
}
export function RecoveryForm({api,login,onClose}:{api:Call;login:string;onClose:()=>void}){
 const [name,N]=useState(login),[id,I]=useState(''),[code,C]=useState(''),[pass,P]=useState(''),[confirm,F]=useState(''),[busy,B]=useState(false),[msg,M]=useState('');
 async function request(){B(true);M('');try{const r=await api('recovery-start',{login:name});I(r.id);C('');M('Если аккаунт доступен и бот может написать вам, он отправит код в личные сообщения. Код действует 5 минут.')}catch(e){M(errorText(e))}finally{B(false)}}
 async function finish(){B(true);M('');try{await api('recovery-finish',{id,code,password:pass});I('');C('');P('');F('');M('Пароль изменён. Вернитесь ко входу.')}catch(e){M('Код неверный, истёк или недоступен. При необходимости запросите новый.')}finally{B(false)}}
 return <div className="recovery-form"><h3>Восстановление пароля</h3><p>Откройте личный чат с ботом EPICMINE Business и нажмите /start, если раньше не писали ему. Код не публикуется в группе.</p>
 <form onSubmit={e=>{e.preventDefault();if(busy)return;if(id){if(code.length===6&&pass.length>=12&&pass===confirm)finish()}else if(/^[a-zA-Z0-9][a-zA-Z0-9_.-]{2,31}$/.test(name.trim()))request()}}>
 {!id?<><label>Логин<input autoComplete="username" value={name} onChange={e=>N(e.target.value)} maxLength={32} required/></label><button disabled={busy||!name}>Отправить код в Telegram</button></>:<>
 <label>Код из Telegram<input inputMode="numeric" autoComplete="one-time-code" value={code} onChange={e=>C(e.target.value.replace(/\D/g,'').slice(0,6))} required/></label>
 <label>Новый пароль<input type="password" autoComplete="new-password" minLength={12} maxLength={128} value={pass} onChange={e=>P(e.target.value)} required/></label><label>Повторите пароль<input type="password" autoComplete="new-password" minLength={12} maxLength={128} value={confirm} onChange={e=>F(e.target.value)} required/></label>
 <button disabled={busy||code.length!==6||pass.length<12||pass!==confirm}>Сбросить пароль</button><button type="button" disabled={busy} onClick={()=>{I('');C('');P('');F('');M('Новый код можно запросить через минуту после предыдущего.')}}>Запросить заново</button></>}
 </form><p role="status">{msg}</p><button type="button" disabled={busy} onClick={onClose}>Назад ко входу</button></div>
}
