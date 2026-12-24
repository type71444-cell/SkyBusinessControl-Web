import React,{useState} from 'react';
import {api} from './requestManager';
type Status={paused:boolean;memoryEnabled:boolean;memoryCount:number;configured:boolean;external:boolean;webSearch:boolean;voice:boolean;files:boolean;keyPresent:boolean};
export default function AssistantSettings(){
 const [status,S]=useState<Status|null>(null),[error,E]=useState(''),[busy,B]=useState(false);
 async function act(action:string,extra:Record<string,unknown>={}){
  B(true);E('');try{S(await api('assistant-settings',{action,...extra}))}catch(e:any){E(String(e?.message||e))}finally{B(false)}
 }
 return <section><h3>EPICMINE Assistant</h3><p>Помощник отвечает только на запросы владельца в закрытой группе. Все участники группы видят его ответы.</p>
 <button disabled={busy} onClick={()=>act('status')}>Обновить состояние</button>{error&&<p role="alert" className="error">{error}</p>}
 {status&&<><p>Статус: {status.configured?(status.paused?'Приостановлен':'Разрешён конфигурацией'):'Выключен в конфигурации'}</p>
 <p>Внешний ИИ: {status.external&&status.keyPresent?'Разрешён, ключ задан':'Не настроен / отключён'} · Поиск: {status.webSearch?'разрешён':'выключен'} · Голос: {status.voice?'разрешён':'выключен'} · Файлы: {status.files?'разрешены':'выключены'}</p>
 <p>Локальная память: {status.memoryCount} заметок.</p>
 <label><input type="checkbox" checked={status.paused} disabled={busy} onChange={e=>act('save',{paused:e.target.checked,memoryEnabled:status.memoryEnabled})}/> Приостановить помощника</label>
 <label><input type="checkbox" checked={status.memoryEnabled} disabled={busy} onChange={e=>act('save',{paused:status.paused,memoryEnabled:e.target.checked})}/> Разрешить локальные заметки</label>
 <button disabled={busy} onClick={()=>{if(window.confirm('Удалить все сохранённые заметки помощника?'))act('clear-memory')}}>Очистить память</button></>}
 <p>API-ключ и разрешения на внешние запросы задаются на сервере. Здесь ключ не отображается.</p>
 </section>
}
