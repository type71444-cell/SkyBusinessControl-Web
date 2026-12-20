import React from 'react';
import {usePageSelection,useSelection,tableKey} from './selection';
import {dateColumns,sortByDate,auditDate,notificationDate} from './dateSort';
type Mode='audit'|'notification';
export function useDateTableSort<T extends readonly unknown[]>(headers:readonly unknown[],rows:readonly T[],mode?:Mode,disabled=false){
 const page=usePageSelection();
 const cols=disabled?[]:mode?[0]:dateColumns(headers);
 const recent=cols.find(i=>headers[i]==='Последняя покупка')??cols[0]??-1;
 const [stored,save]=useSelection<string>('sort.'+tableKey(page,[...headers]).slice(6), '');
 const match=/^(\d{1,2}):(asc|desc)$/.exec(stored||'');
 const col=match&&cols.includes(Number(match[1]))?Number(match[1]):recent;
 const direction=match&&cols.includes(Number(match[1]))&&match[2]==='asc'?'asc':'desc';
 const sorted=col<0?rows:sortByDate(rows,r=>mode==='audit'?auditDate(r[col]):mode==='notification'?notificationDate(r[col]):r[col],direction);
 return {rows:sorted,header:(v:unknown,i:number)=>cols.includes(i)?<th key={i} aria-sort={i===col?(direction==='desc'?'descending':'ascending'):'none'}><button type="button" className="date-sort-header" onClick={()=>save(i+':'+(i===col&&direction==='desc'?'asc':'desc'))} title="Изменить порядок сортировки">{String(v)} <span aria-hidden="true">{i===col?(direction==='desc'?'↓':'↑'):'↕'}</span></button></th>:<th key={i}>{v as React.ReactNode}</th>};
}
