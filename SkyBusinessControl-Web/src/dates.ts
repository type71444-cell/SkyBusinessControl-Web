/** Presentation-only Russian date format. ISO dates and timestamps stay unchanged in requests and state used for API arithmetic. */
const MSK='Europe/Moscow';
export function isISODate(value:string):boolean{
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
 const d=new Date(value+'T00:00:00Z');
 return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===value;
}
export function dateOnly(value:unknown):string{
 if(typeof value!=='string'||!isISODate(value))return '—';
 return value.slice(8,10)+'.'+value.slice(5,7)+'.'+value.slice(2,4);
}
export function parseDateInput(value:string):string|null{
 const m=/^(\d{2})[./](\d{2})[./](\d{2}|\d{4})$/.exec(value.trim());
 if(!m)return null;
 const iso=(m[3].length===2?'20'+m[3]:m[3])+'-'+m[2]+'-'+m[1];
 return isISODate(iso)?iso:null;
}
/** Allows typing digits on phones without requiring a separator key. ISO paste is supported. */
export function normalizeDateInput(value:string):string{
 if(isISODate(value.trim()))return dateOnly(value.trim());
 const digits=value.replace(/[^0-9]/g,'').slice(0,8);
 return [digits.slice(0,2),digits.slice(2,4),digits.slice(4,8)].filter(Boolean).join('.');
}
function mskDateParts(d:Date){
 if(!Number.isFinite(d.getTime()))return null;
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone:MSK,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(d);
 const get=(k:string)=>parts.find(p=>p.type===k)?.value||'';
 return {date:get('day')+'.'+get('month')+'.'+get('year').slice(-2),hm:get('hour')+':'+get('minute'),seconds:get('second')};
}
export function formatTimestampMs(value:unknown):string{
 if(typeof value!=='number'||!Number.isFinite(value)||value<=0)return '—';
 const p=mskDateParts(new Date(value));return p?p.date+' '+p.hm+':'+p.seconds+' МСК':'—';
}
export function formatTimestampSec(value:unknown):string{
 const numeric=typeof value==='number'?value:typeof value==='string'&&/^\d+$/.test(value)?Number(value):NaN;
 return formatTimestampMs(numeric*1000);
}
function formatDateValue(value:unknown,chart=false):string{
 if(typeof value!=='string'||!value.trim())return '—';
 const s=value.trim();
 if(isISODate(s))return dateOnly(s);
 if(chart&&/^\d{4}-(0[1-9]|1[0-2])$/.test(s))return s.slice(5)+'.'+s.slice(2,4);
 // Recognized ISO/local timestamp; validate date & clock before interpreting.
 const m=/^(\d{4}-\d{2}-\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,9}))?)?(Z|[+-]\d{2}:?\d{2})?$/.exec(s);
 if(m&&isISODate(m[1])&&+m[2]<24&&+m[3]<60&&(!m[4]||+m[4]<60)){
  let date=dateOnly(m[1]),hm=m[2]+':'+m[3],seconds=m[4];
  if(m[6]){
   const zone=m[6].replace(/^([+-]\d{2})(\d{2})$/,'$1:$2');
   const d=new Date(m[1]+'T'+hm+':'+(seconds||'00')+(m[5]?'.'+m[5].slice(0,3):'')+zone);
   const p=mskDateParts(d);
   if(!p)return '—';
   date=p.date;hm=p.hm;seconds=seconds?p.seconds:undefined;
  }
  return date+' '+hm+(!chart?':'+(seconds||'00'):'')+(chart?'':' МСК');
 }
 // Legacy messages may already have local DD.MM.YYYY date/time.
 const old=/^(\d{2})[./](\d{2})[./](\d{2}|\d{4})(?: (\d{2}):(\d{2})(?::(\d{2}))?(?: МСК)?)?$/.exec(s);
 if(old&&isISODate((old[3].length===2?'20'+old[3]:old[3])+'-'+old[2]+'-'+old[1])&&(!old[4]||(+old[4]<24&&+old[5]<60&&(!old[6]||+old[6]<60))))return old[1]+'.'+old[2]+'.'+old[3].slice(-2)+(old[4]?' '+old[4]+':'+old[5]+(!chart?':'+(old[6]||'00'):'')+(chart?'':' МСК'):'');
 return '—';
}
export const displayDate=(value:unknown)=>formatDateValue(value);
export const chartDate=(value:unknown)=>formatDateValue(value,true);
/** Format only a known timestamp at the start/end of one status/audit string. */
export function displayAuditLine(line:string):string{
 const split=/^(\d{4}-\d{2}-\d{2}T\S+|\d{2}[/.]\d{2}[/.]\d{2,4}(?: \d{2}:\d{2}(?::\d{2})?(?: МСК)?)?) (.*)$/.exec(line);if(!split)return line;
 const d=displayDate(split[1]);return d==='—'?line:d+' '+split[2];
}
export function displayStatusLine(line:unknown):string{
 if(typeof line!=='string')return '—';
 return line.replace(/\b\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:?\d{2})/g,s=>{const d=displayDate(s);return d==='—'?s:d});
}
export function displayNotification(line:unknown):string{
 if(typeof line!=='string')return '—';
 return line.split('\n').map(l=>{const m=/^(Дата:\s*)(.*)$/.exec(l);if(!m)return l;const date=displayDate(m[2]);return date==='—'?l:m[1]+date}).join('\n');
}
/** Only known date fields in an on-screen action/report copy; not arbitrary text or IDs. */
export function presentDates(value:unknown):unknown{
 if(Array.isArray(value))return value.map(presentDates);
 if(value&&typeof value==='object'){
  return Object.fromEntries(Object.entries(value).map(([k,v])=>{
   if(['status','xml'].includes(k)&&typeof v==='string')return [k,displayStatusLine(v)];
   if(['date','dateMsk','fiscalDate','operationDate','paymentDate','from','to','started','finished','observed','detailsCheckedAt','receiptCheckedAt','fiscalAttemptAt'].includes(k)&&typeof v==='string'){
    const d=displayDate(v);return [k,d==='—'?v:d];
   }
   if(['checkedAt','expiresEstimate','lastKnownAt','balanceCheckedAt'].includes(k)&&(typeof v==='number'||typeof v==='string')){
    const formatted=typeof v==='string'&&!/^\d+$/.test(v)?displayDate(v):formatTimestampSec(v);return [k,formatted==='—'?v:formatted];
   }
   return [k,presentDates(v)];
  }));
 }
 return value;
}
