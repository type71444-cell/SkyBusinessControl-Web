import React,{createContext,useContext} from 'react';

/** Screen privacy only. API and ContentContext still enforce the actual access rights. */
export const PrivacyContext=createContext(false);
export const usePrivacy=()=>useContext(PrivacyContext);

/** In private mode the original value is not rendered, even in a tooltip or accessibility label. */
export function PrivateValue({children}:{children:React.ReactNode}){
 return usePrivacy()?<span className="privacy-mask" aria-label="Значение скрыто">••••••</span>:<>{children}</>;
}
export function HiddenData({label='Данные скрыты режимом конфиденциальности'}:{label?:string}){
 return <div className="privacy-placeholder" role="status">{label}</div>;
}
export function PrivacyToggle({active,onToggle}:{active:boolean;onToggle:()=>void}){
 const label=active?'Показать баланс и показатели':'Скрыть баланс и показатели';
 return <button type="button" className={'privacy-toggle'+(active?' privacy-toggle-active':'')} aria-label={label} aria-pressed={active} title={label} onClick={onToggle}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.8"/>{active&&<path d="m3 3 18 18"/>}</svg><span className="privacy-toggle-label">{active?'Скрыто':'Приватность'}</span></button>;
}
