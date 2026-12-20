import {dateOnly,isISODate} from "./dates";
export type Preset='today'|'yesterday'|'7'|'14'|'30'|'90'|'365'|'custom';
export type DateRange={from:string;to:string};
export type Period={preset:Preset;from?:string;to?:string};
export type Group='auto'|'hour'|'day'|'week'|'month';
const dayMs=86400000;
export const presets:ReadonlyArray<[Preset,string]>=[['today','Сегодня'],['yesterday','Вчера'],['7','7 дней'],['14','14 дней'],['30','30 дней'],['90','90 дней'],['365','365 дней']];
export function moscowToday(now=new Date()){
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Moscow',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 return ['year','month','day'].map(k=>parts.find(p=>p.type===k)!.value).join('-');
}
export function shiftDay(day:string,n:number){return new Date(Date.parse(day+'T00:00:00Z')+dayMs*n).toISOString().slice(0,10)}
export function validDay(day:string){return isISODate(day)&&day>='2000-01-01'}
export function rangeDays(r:DateRange){return Math.round((Date.parse(r.to+'T00:00:00Z')-Date.parse(r.from+'T00:00:00Z'))/dayMs)+1}
export function validRange(r:DateRange,today=moscowToday()){return validDay(r.from)&&validDay(r.to)&&r.from<=r.to&&r.to<=today&&rangeDays(r)<=365}
export function resolvePeriod(p:Period,today=moscowToday()):DateRange{
 if(p.preset==='custom'&&p.from&&p.to&&validRange({from:p.from,to:p.to},today))return {from:p.from,to:p.to};
 if(p.preset==='yesterday'){const d=shiftDay(today,-1);return {from:d,to:d}}
 const n=p.preset==='today'?1:presets.some(([k])=>k===p.preset)?Number(p.preset):7;
 return {from:shiftDay(today,1-n),to:today};
}
export function previousRange(r:DateRange):DateRange{const n=rangeDays(r);return {from:shiftDay(r.from,-n),to:shiftDay(r.to,-n)}}
export function dateLabel(d:string){return dateOnly(d)}
export function rangeLabel(r:DateRange){return r.from===r.to?dateLabel(r.from):dateLabel(r.from)+' — '+dateLabel(r.to)}
export function effectiveGroup(group:Group,r:DateRange):Exclude<Group,'auto'>{
 const days=rangeDays(r);
 if(group==='hour'&&days>31)return 'day';
 if(group!=='auto')return group;
 return days===1?'hour':days>90?'week':'day';
}
export function dateList(r:DateRange){return Array.from({length:rangeDays(r)},(_,i)=>shiftDay(r.from,i))}
