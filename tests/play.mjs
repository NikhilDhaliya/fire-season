// node play.mjs '<js run after load; may be async; shot(name) saves a picture; run(sec, fn) advances the game>' [level] [w] [h] [port]
import { open } from './cdp.mjs'; const [,, js, L = 2, w = 1600, h = 900, port = 9391] = process.argv, b = await open({ w: +w, h: +h, port: +port }); await b.ready();
await b.ev(`(()=>{const d=game;d.manual=true;d.setLevel(${+L});for(let i=0;i<20;i++)d.frame(.1,16);window.S=d.S;window.G=d.sim.G;window.sim=d.sim;window.foes=sim.foes;window.V3=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
window.mouse=(x,y)=>dispatchEvent(new MouseEvent('mousemove',{clientX:x,clientY:y,bubbles:true}));
window.run=(s,f)=>{for(let i=0;i<s*60;i++){f&&f(i);d.frame(1/60,16)}};window.fast=(s,f)=>{for(let i=0;i<s*60;i++){f&&f(i);d.sim.step(1/60);S.events.length=0}};
window.start=()=>{game.sound.toggle=()=>true;game.start()};
window.place=(x,y,z,h)=>{Object.assign(S,{x,y,z,h,p:0,roll:0,turn:0,pr:0,dead:0,hp:100});sim.cam.h=h;sim.cam.p=0;sim.cam.roll=0;ren=d.ren.reset=1};
// a simple pilot: point the cursor at a target
window.chase=(e,k=1)=>{if(!e)return;const c=sim.camera(sim.jet()),r=[e.pos[0]-c.pos[0],e.pos[1]-c.pos[1],e.pos[2]-c.pos[2]],dt=(a)=>r[0]*a[0]+r[1]*a[1]+r[2]*a[2],z=dt(c.f);let x=dt(c.r)/Math.max(Math.abs(z),1)/c.tan/(innerWidth/innerHeight),y=dt(c.u)/Math.max(Math.abs(z),1)/c.tan;if(z<0){x=Math.sign(x)||1;y=0}mouse(innerWidth/2*(1+Math.max(-.9,Math.min(.9,x*k))),innerHeight/2*(1-Math.max(-.9,Math.min(.9,y*k))))};})()`);
const parts = js.split(/shot\('([^']+)'\);?/); for (let i = 0; i < parts.length; i += 2) { if (parts[i].trim()) { const r = await b.ev(`(async()=>{${parts[i]}})()`); if (r !== undefined) console.log(r); } if (parts[i + 1]) await b.shot(parts[i + 1] + '.png'); }
console.log(b.logs.join('\n').slice(0, 2500)); b.close();
