import {useSelection} from './selection';
import {parseDateInput,normalizeDateInput} from "./dates";
import React,{useEffect,useRef,useState} from 'react';
import {type Period,type DateRange,type Group,presets,moscowToday,resolvePeriod,rangeLabel,validRange,validDay,shiftDay,rangeDays,effectiveGroup,dateLabel} from './period';

export function usePeriod(initial:Period['preset']='7',key?:string){
 const [period,setPeriod]=useSelection<Period>(key,{preset:initial}),[today,setToday]=useState(moscowToday);
 useEffect(()=>{const refresh=()=>setToday(moscowToday());const id=setInterval(refresh,30000);window.addEventListener('focus',refresh);return()=>{clearInterval(id);window.removeEventListener('focus',refresh)}},[]);
 return {period,setPeriod,today,range:resolvePeriod(period,today)};
}
function monthShift(month:string,n:number){const d=new Date(month+'T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+n);return d.toISOString().slice(0,10)}
function CalendarMonth({month,from,to,today,onPick}:{month:string;from:string;to:string;today:string;onPick:(d:string)=>void}){
 const start=new Date(month+'T00:00:00Z'),offset=(start.getUTCDay()+6)%7;
 const count=Math.round((Date.parse(monthShift(month,1)+'T00:00:00Z')-start.getTime())/86400000);
 return <div className="period-month"><div className="period-month-title">{start.toLocaleDateString('ru-RU',{month:'long',year:'numeric',timeZone:'UTC'})}</div><div className="period-grid">{['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(d=><span className="period-weekday" key={d}>{d}</span>)}{Array.from({length:offset},(_,i)=><span key={'blank'+i}/>)}{Array.from({length:count},(_,i)=>{const d=shiftDay(month,i);const endpoint=d===from||d===to;const inside=validDay(from)&&validDay(to)&&d>from&&d<to;return <button key={d} type="button" aria-label={dateLabel(d)} aria-pressed={endpoint||inside} disabled={d>today||d<'2000-01-01'} className={'period-day'+(endpoint?' period-endpoint':inside?' period-inside':'')+(d===today?' period-today':'')} onClick={()=>onPick(d)}>{i+1}</button>})}</div></div>
}
export function PeriodPicker({period,onChange,today,group,onGroup}:{period:Period;onChange:(p:Period)=>void;today:string;group?:Group;onGroup?:(g:Group)=>void}){
 const range=resolvePeriod(period,today);
 const [open,O]=useState(false),[text,D]=useState<DateRange>({from:dateLabel(range.from),to:dateLabel(range.to)}),[month,M]=useState(range.to.slice(0,7)+'-01'),[pickingEnd,B]=useState(false);
 const root=useRef<HTMLDivElement>(null),toggle=useRef<HTMLButtonElement>(null);
 const draft:DateRange={from:parseDateInput(text.from)||"",to:parseDateInput(text.to)||""};
 const valid=validRange(draft,today);
 function close(){O(false);toggle.current?.focus()}
 useEffect(()=>{if(!open)return;const click=(e:PointerEvent)=>{if(root.current&&!root.current.contains(e.target as Node))O(false)};const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.preventDefault();O(false);toggle.current?.focus()}};document.addEventListener('pointerdown',click);document.addEventListener('keydown',key);return()=>{document.removeEventListener('pointerdown',click);document.removeEventListener('keydown',key)}},[open]);
 function pick(d:string){
  if(!pickingEnd||!validDay(draft.from)){D({from:dateLabel(d),to:dateLabel(d)});B(true)}
  else{D({from:dateLabel(d<draft.from?d:draft.from),to:dateLabel(d<draft.from?draft.from:d)});B(false)}
 }
 return <div className="period-control" ref={root}><div className="period-top"><div className="period-presets" role="group" aria-label="Быстрый выбор периода">{presets.map(([k,label])=><button type="button" key={k} className={period.preset===k?'period-active':''} aria-pressed={period.preset===k} onClick={()=>{onChange({preset:k});O(false)}}>{label}</button>)}</div><button ref={toggle} type="button" className={'period-trigger'+(period.preset==='custom'?' period-custom':'')} aria-expanded={open} aria-label={'Календарь периода: '+rangeLabel(range)} onClick={()=>{if(open){close();return}D({from:dateLabel(range.from),to:dateLabel(range.to)});M(range.to.slice(0,7)+'-01');B(false);O(true)}}><span aria-hidden="true">▦</span> {rangeLabel(range)} <span aria-hidden="true">{open?'▴':'▾'}</span></button>
 {group!==undefined&&onGroup&&<label className="period-group">Группировка <select value={group==='hour'&&rangeDays(range)>31?'day':group} onChange={e=>onGroup(e.target.value as Group)}><option value="auto">Авто ({({hour:'часы',day:'дни',week:'недели',month:'месяцы'})[effectiveGroup('auto',range)]})</option><option value="hour" disabled={rangeDays(range)>31}>По часам</option><option value="day">По дням</option><option value="week">По неделям</option><option value="month">По месяцам</option></select></label>}<small className="period-meta">{rangeDays(range)} дн. · МСК</small></div>
 {open&&<div className="period-popover" role="group" aria-label="Выбор диапазона дат"><div className="period-nav"><button type="button" aria-label="Предыдущий месяц" disabled={month<='2000-01-01'} onClick={()=>M(monthShift(month,-1))}>‹</button><span>{pickingEnd?'Выберите последний день':'Выберите первый и последний день'}</span><button type="button" aria-label="Следующий месяц" disabled={month>=today.slice(0,7)+'-01'} onClick={()=>M(monthShift(month,1))}>›</button></div><div className="period-months">{month>'2000-01-01'&&<CalendarMonth month={monthShift(month,-1)} {...draft} today={today} onPick={pick}/>}<CalendarMonth month={month} {...draft} today={today} onPick={pick}/></div><div className="period-fields">{(['from','to'] as const).map(k=><label key={k}>{k==='from'?'С':'По'} <input type="text" inputMode="numeric" placeholder="ДД/ММ/ГГГГ" aria-label={k==='from'?'Дата начала (ДД/ММ/ГГГГ)':'Дата окончания (ДД/ММ/ГГГГ)'} aria-invalid={!!text[k]&&!validDay(draft[k])} maxLength={10} value={text[k]} onChange={e=>{const v=normalizeDateInput(e.target.value);D({...text,[k]:v});B(false);const iso=parseDateInput(v);if(iso&&validDay(iso)&&iso<=today)M(iso.slice(0,7)+'-01')}}/></label>)}</div>{!valid&&<p role="alert" className="error">Укажите корректные даты: не более 365 дней, без будущих дат.</p>}<div className="period-actions"><small>{valid?rangeDays(draft)+' дн. · '+rangeLabel(draft):'Диапазон не выбран'}</small><button type="button" onClick={close}>Отмена</button><button type="button" className="period-apply" disabled={!valid} onClick={()=>{onChange({preset:'custom',...draft});close()}}>Применить</button></div></div>}</div>
}
