// Browser-only weather animation. Independent of UI motion and wallpaper preferences.
const kinds = ['snow','rain','leaves','petals','storm'];
export function startWeather(canvas:HTMLCanvasElement, weather:string, enabled:boolean, quality:string):()=>void {
 const ctx=canvas.getContext('2d');
 if(!ctx)return ()=>{};
 const clear=()=>ctx.clearRect(0,0,canvas.width,canvas.height);
 clear();
 if(!enabled||!kinds.includes(weather)||quality==='off')return ()=>{};
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const weak=(navigator.hardwareConcurrency||4)<=4;
 const count=quality==='max'?40:quality==='eco'?10:weak?10:24;
 const interval=quality==='max'?1000/30:weak||quality==='eco'?1000/15:40;
 const particles=Array.from({length:count},()=>({x:Math.random(),y:Math.random(),s:1+Math.random()*2,drift:(Math.random()-.5)*.0015}));
 let frame:number|null=null,last:number|null=null,disposed=false;
 const canRun=()=>!disposed&&!document.hidden&&!(quality==='auto'&&reduced.matches);
 function stop(){if(frame!==null)cancelAnimationFrame(frame);frame=null;last=null;}
 function tick(t:number){
  frame=null;
  if(!canRun())return;
  if(last===null||t-last>=interval){
   const delta=last===null?interval/40:Math.min(100,t-last)/40;last=t;
   const w=canvas.clientWidth,h=canvas.clientHeight;
   if(w>0&&h>0){
    const scale=Math.min(1,900/w),bw=Math.max(1,Math.round(w*scale)),bh=Math.max(1,Math.round(h*scale));
    if(canvas.width!==bw||canvas.height!==bh){canvas.width=bw;canvas.height=bh;}
    clear();ctx!.fillStyle=weather==='leaves'?'#ffbf6dcc':weather==='petals'?'#ffc9dfcc':'#ffffffdd';ctx!.strokeStyle='#b9dbffbb';
    for(const a of particles){
     a.y=(a.y+(weather==='rain'||weather==='storm'?.012:.0017)*a.s*delta)%1;
     a.x=(a.x+(a.drift+.0005)*delta+1)%1;
     const x=a.x*bw,y=a.y*bh;
     ctx!.beginPath();
     if(weather==='rain'||weather==='storm'){ctx!.moveTo(x,y);ctx!.lineTo(x-3,y+12);ctx!.stroke();}
     else{ctx!.ellipse(x,y,a.s,weather==='snow'?a.s:a.s*1.6,a.y*7,0,Math.PI*2);ctx!.fill();}
    }
   }
  }
  frame=requestAnimationFrame(tick);
 }
 function sync(){stop();if(canRun())frame=requestAnimationFrame(tick);else clear();}
 document.addEventListener('visibilitychange',sync);
 reduced.addEventListener('change',sync);
 sync();
 return ()=>{disposed=true;stop();document.removeEventListener('visibilitychange',sync);reduced.removeEventListener('change',sync);clear();};
}
