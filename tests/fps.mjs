// Frame rate in a real fight: node fps.mjs [wave] [seconds]
import { open } from './cdp.mjs'; const [,, wave = 3, secs = 14, port = 9391] = process.argv, b = await open({ port: +port }); await b.ready(); await b.sleep(1600);
console.log(await b.ev(`(()=>{const d=game,S=d.S,sim=d.sim,G=sim.G;window.S=S;sim.begin();document.body.classList.add('flying');G.wave=${wave};G.rest=1;S.y=200;S.z=3600;
 const mouse=(x,y)=>dispatchEvent(new MouseEvent('mousemove',{clientX:x,clientY:y,bubbles:true}));window.T=[];window.K={draw:[],step:[]};
 const od=d.ren.draw,of=sim.fill,os=sim.step;let l=performance.now(),tgt;
 const f=n=>{T.push([n-l,sim.parts.length,sim.foes.length]);l=n;if(!tgt||tgt.gone)tgt=sim.foes.filter(e=>!e.gone&&!(e.late>0)&&e.k!=='tank').sort((a,b)=>Math.hypot(a.pos[0]-S.x,a.pos[2]-S.z)-Math.hypot(b.pos[0]-S.x,b.pos[2]-S.z))[0];
  if(tgt){const c=sim.camera(sim.jet()),r=[0,1,2].map(i=>tgt.pos[i]-c.pos[i]),q=a=>r[0]*a[0]+r[1]*a[1]+r[2]*a[2],z=q(c.f);let x=q(c.r)/Math.max(Math.abs(z),1)/c.tan/(innerWidth/innerHeight),y=q(c.u)/Math.max(Math.abs(z),1)/c.tan;if(z<0){x=Math.sign(x)||1;y=.1}if(S.radar<90)y=.6;mouse(innerWidth/2*(1+Math.max(-.9,Math.min(.9,x))),innerHeight/2*(1-Math.max(-.9,Math.min(.9,y))));S.guns=z>0&&Math.abs(x)<.3;S.salvo=z>0&&(n%6000)<2200}
  requestAnimationFrame(f)};requestAnimationFrame(f);return 'on'})()`));
for (let i = 0; i < +secs; i += 3.5) { await b.sleep(3500); await b.shot('f' + Math.round(i / 3.5) + '.png'); }
console.log(await b.ev(`(()=>{const a=T.slice(90),t=a.map(x=>x[0]).sort((p,q)=>p-q);return 'fps '+(1000*t.length/t.reduce((p,q)=>p+q,0)).toFixed(0)+' median '+t[t.length>>1].toFixed(1)+' p95 '+t[Math.floor(t.length*.95)].toFixed(0)+' p99 '+t[Math.floor(t.length*.99)].toFixed(0)+' level '+game.level+' max parts '+Math.max(...a.map(x=>x[1]))+' kills '+game.sim.G.kills+' crashes '+S.lost+' wave '+game.sim.G.wave})()`));
console.log(b.logs.join('\n').slice(0, 800)); b.close();
