import {isISODate} from './dates';

/** Only known date columns are sorted, not arbitrary numbers, identifiers or text. */
export function dateSortValue(value:unknown):number|null{
 if(typeof value!=='string')return null;
 const s=value.trim();
 let m=/^(\d{2})[/.](\d{2})[/.](\d{2}|\d{4})(?:[ T](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,9}))?)?(?: МСК)?)?$/.exec(s);
 if(m){
  const day=(m[3].length===2?'20'+m[3]:m[3])+'-'+m[2]+'-'+m[1];
  return parseDate(day,m[4],m[5],m[6],m[7]);
 }
 m=/^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,9}))?)?(Z|[+-]\d{2}:?\d{2}| МСК)?)?$/.exec(s);
 if(m)return parseDate(m[1],m[2],m[3],m[4],m[5],m[6]);
 // Monthly chart labels.
 m=/^(0[1-9]|1[0-2])[./](\d{2}|\d{4})$/.exec(s);
 if(m)return parseDate((m[2].length===2?'20'+m[2]:m[2])+'-'+m[1]+'-01');
 m=/^(\d{4})-(0[1-9]|1[0-2])$/.exec(s);
 if(m)return parseDate(m[1]+'-'+m[2]+'-01');
 return null;
}
function parseDate(day:string,h='00',m='00',s='00',fraction='',zone='+03:00'):number|null{
 if(!isISODate(day)||+h>23||+m>59||+s>59)return null;
 const normalized=zone===' МСК'?'+03:00':zone.replace(/^([+-]\d{2})(\d{2})$/,'$1:$2');
 const n=Date.parse(day+'T'+h+':'+m+':'+s+'.'+fraction.slice(0,3).padEnd(3,'0')+normalized);
 return Number.isFinite(n)?n:null;
}
export function sortByDate<T>(rows:readonly T[],date:(row:T)=>unknown,direction:'asc'|'desc'='desc'):T[]{
 return rows.map((row,i)=>({row,i,date:dateSortValue(date(row))})).sort((a,b)=>{
  if(a.date===null)return b.date===null?a.i-b.i:1;
  if(b.date===null)return -1;
  return (direction==='desc'?b.date-a.date:a.date-b.date)||a.i-b.i;
 }).map(x=>x.row);
}
export function auditDate(line:unknown):string{
 if(typeof line!=='string')return '';
 return /^(\d{4}-\d{2}-\d{2}T\S+|\d{2}[/.]\d{2}[/.]\d{2,4}(?: \d{2}:\d{2}(?::\d{2})?(?: МСК)?)?)(?=\s|$)/.exec(line)?.[1]||'';
}
export function notificationDate(line:unknown):string{
 return typeof line==='string'?(/^Дата:\s*([^\r\n]+)/m.exec(line)?.[1]||'').trim():'';
}
export function dateColumns(headers:readonly unknown[]):number[]{
 return headers.flatMap((header,i)=>typeof header==='string'&&/^(Дата(?:\s+(?:покупки|операции|оплаты|события|платежа))?|Начало|Окончание|Первая покупка|Последняя покупка)$/i.test(header.trim())?[i]:[]);
}
