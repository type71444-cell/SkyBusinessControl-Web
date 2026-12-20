import {useContext} from 'react';
import {SelectionContext,useSelectionSnapshot,useStoredValue} from './selection';
export function useWorkspace<T extends object>(uid:string|undefined,kind:string,initial:()=>T,api:(p:string,b?:any)=>Promise<any>,guest?:()=>T){
 const store=useContext(SelectionContext);const [value,save]=useStoredValue(store,kind,initial,guest);const state=useSelectionSnapshot(store);
 return {value,save,status:uid?state.status:'Локально'};
}
