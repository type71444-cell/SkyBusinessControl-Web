const noCache = {'Cache-Control':'no-store, private','Content-Type':'application/json; charset=utf-8','X-Content-Type-Options':'nosniff'};
const error = (status,message) => new Response(JSON.stringify({error:message}),{status,headers:noCache});
export async function proxy({request,env}, health=false){
 const incoming=new URL(request.url);
 if(health ? incoming.pathname!='/health' : !/^\/api\/[a-z0-9-]+$/.test(incoming.pathname)||incoming.pathname==='/api/nas-sync') return error(404,'Маршрут не найден');
 if(health ? !['GET','HEAD'].includes(request.method) : request.method!=='POST') return error(405,'Метод не разрешён');
 if(!health && (request.headers.get('Origin')!==incoming.origin || request.headers.get('Content-Type')!=='application/json')) return error(403,'Запрос отклонён');
 let origin;
 try{origin=new URL(env.BACKEND_ORIGIN);if(origin.protocol!=='https:'||origin.username||origin.password||origin.pathname!=='/'||origin.search||origin.hash||origin.origin===incoming.origin)throw Error();}catch{return error(503,'Backend не настроен');}
 const headers=new Headers({Accept:'application/json'});
 let body;
 if(!health){
  const length=Number(request.headers.get('Content-Length')||0);if(length>16384)return error(413,'Запрос слишком большой');
  const reader=request.body?.getReader();const chunks=[];let size=0;
  if(reader){while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>16384){await reader.cancel();return error(413,'Запрос слишком большой');}chunks.push(value);}}
  body=new Uint8Array(size);let offset=0;for(const chunk of chunks){body.set(chunk,offset);offset+=chunk.length;}
  headers.set('Content-Type','application/json');
  const cookie=request.headers.get('Cookie')?.split(';').map(x=>x.trim()).find(x=>x.startsWith('__Host-sbc='));if(cookie)headers.set('Cookie',cookie);
 }
 try{
  const started=performance.now(), timeout=AbortSignal.timeout(95000);
  // A closed browser request can cancel the origin fetch when supported by the runtime.
  const signal=typeof AbortSignal.any==='function'?AbortSignal.any([timeout,request.signal]):timeout;
  const upstream=await fetch(new URL(incoming.pathname,origin),{method:request.method,headers,body,redirect:'manual',cache:'no-store',signal});
  if(upstream.status>=300&&upstream.status<400)return error(502,'Backend вернул перенаправление');
  const out=new Headers(noCache);out.set('Server-Timing','origin;dur='+Math.round(performance.now()-started));const type=upstream.headers.get('Content-Type');if(type)out.set('Content-Type',type);
  if(!health){const cookie=upstream.headers.get('Set-Cookie');if(cookie?.startsWith('__Host-sbc='))out.append('Set-Cookie',cookie);}
  return new Response(request.method==='HEAD'?null:upstream.body,{status:upstream.status,headers:out});
 }catch{return error(502,'Backend недоступен. Повторите запрос позднее.');}
}
