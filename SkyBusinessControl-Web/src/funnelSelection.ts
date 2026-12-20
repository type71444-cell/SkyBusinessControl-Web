export const GOAL_LIMIT=24;
export type FunnelChoice={selected:string[],composite:string};
export type CatalogGoal={id:string|number,name:string,steps?:CatalogGoal[]};
const valid=(id:string)=>/^[1-9][0-9]{0,15}$/.test(id);
export function addGoal(choice:FunnelChoice,raw:string,catalog:CatalogGoal[]){
 const id=raw.trim(),g=catalog.find(g=>String(g.id)===id),steps=g?.steps||[];
 const fail=(message:string)=>({choice,ok:false,message});
 if(!valid(id))return fail('Введите корректный ID цели.');
 const ids=[...steps.map(s=>String(s.id)),id];
 if(ids.some(x=>!valid(x)))return fail('Метрика вернула некорректный ID шага. Обновите список целей.');
 const selected=[...new Set([...choice.selected,...ids])];
 const composite=steps.length?id:choice.composite;
 if(selected.length>GOAL_LIMIT)return fail('Лимит: '+GOAL_LIMIT+' целей. Уберите ненужные цели и повторите.');
 if(selected.length===choice.selected.length&&composite===choice.composite)return fail('Эта цель уже добавлена.');
 return {choice:{selected,composite},ok:true,message:steps.length?'Составная цель добавлена.':'Цель добавлена.'};
}
export function removeGoal(choice:FunnelChoice,id:string):FunnelChoice{
 return {selected:choice.selected.filter(x=>x!==id),composite:choice.composite===id?'':choice.composite};
}
