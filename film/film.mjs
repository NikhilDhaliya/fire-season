// Records real play, frame by frame, with the game's own sound.
// node film.mjs shots.js outfolder [w] [h] [level] [every] [only]   every > 1: only every n-th frame, as pictures. only: film just these shots, a,b
// The pilot depends on the window size, so preview at the final size with a high level (8 is the quickest).
import { open } from '../tests/cdp.mjs'; import fs from 'fs'; import { spawn } from 'child_process';
const [,, file, out, w = 1920, h = 1080, L = 0, every = 1, only = ''] = process.argv, want = only ? only.split(',') : null, pre = +every > 1, b = await open({ w: +w, h: +h, port: 9398 }); await b.ready();
await b.ev(`(()=>{const d=game;d.manual=true;d.setLevel(${+L});let sd=20261222;Math.random=()=>(sd=(sd*48271)%2147483647)/2147483647;window.seed=n=>{sd=n*7919+11};
window.S=d.S;window.sim=d.sim;window.G=sim.G;window.foes=sim.foes;window.LOG=[];window.T=0;const TAU=Math.PI*2,ang=a=>{a=(a+Math.PI)%TAU;return(a<0?a+TAU:a)-Math.PI};
d.sound.update=(s,e)=>{LOG.push([{thr:s.thr,burn:s.burn,spd:s.spd,skim:s.skim,dead:s.dead,guns:s.guns,piloted:s.piloted,pourK:s.pourK},e.map(x=>typeof x==='string'?x:{...x})])};
window.mouse=(x,y)=>dispatchEvent(new MouseEvent('mousemove',{clientX:x,clientY:y,bubbles:true}));
window.begin=()=>{const c=innerWidth/2,q=innerHeight/2;mouse(c-90,q);mouse(c,q);mouse(c+60,q);mouse(c,q);d.sound.toggle=()=>true;d.start();document.body.classList.add('known')};
window.cur=[0,0];window.point=(x,y,k=.16)=>{cur[0]+=(Math.max(-.95,Math.min(.95,x))-cur[0])*k;cur[1]+=(Math.max(-.92,Math.min(.92,y))-cur[1])*k;mouse(innerWidth/2*(1+cur[0]),innerHeight/2*(1-cur[1]))};
window.place=(x,y,z,h,p=0)=>{Object.assign(S,{x,y,z,h,p,roll:0,turn:0,pr:0,dead:0,hp:100,inv:0,burn:0,spin:0,loop:0,flip:0,guns:false,salvo:false,pouring:false,burnHeld:false,pain:0,white:0,slowT:0,got:null,flash:0,shake:0});Object.assign(sim.cam,{h,p:p*.82,roll:0,near:1});cur[0]=cur[1]=0;point(0,0);d.ren.reset=1};
window.clear=()=>{foes.length=0;for(const k of ['shots','missiles','bombs','picks','parts','bits'])if(sim[k])sim[k].length=0;G.rest=99;G.on=true;for(const k in S.pow)S.pow[k]=0;S.water=1};
window.curve=v=>{const a=Math.abs(v);return a<.035?0:Math.sign(v)*Math.pow(Math.min(1,(a-.035)/.965),1.3)};
window.fast=(s,f)=>{for(let i=0;i<s*60;i++){f&&f(i);S.in.x=curve(Math.max(-1,Math.min(1,cur[0]*.5/.34875)));S.in.y=curve(cur[1]/.92);sim.step(1/60);S.events.length=0}};
window.foe=(k,f,r,u,o={})=>{const s=Math.sin(S.h),c=Math.cos(S.h),x=S.x+s*f+c*r,z=S.z+c*f-s*r,y=S.y+u,e=sim.foe(k,[x,y,z],o);e.vel=o.vel||[-s*60,0,-c*60];e.f=e.vel.map(v=>v/Math.hypot(...e.vel));e.r=[e.f[2],0,-e.f[0]];return e};
const see=p=>{const c=sim.camera(sim.jet()),r=[0,1,2].map(i=>p[i]-c.pos[i]),q=a=>r[0]*a[0]+r[1]*a[1]+r[2]*a[2],z=q(c.f);return[q(c.r)/Math.max(Math.abs(z),1)/c.tan/(innerWidth/innerHeight),q(c.u)/Math.max(Math.abs(z),1)/c.tan,z]};window.see=see;
// the game's own squads, moved to where the camera will be: squad(4, k => positions) with [forward, right, up] from the jet
window.squad=(w,pos)=>{const n0=foes.length,g=G.wave;G.wave=w-1;sim.wave();G.wave=g;G.rest=99;const s=Math.sin(S.h),c=Math.cos(S.h),cnt={};for(const e of foes.slice(n0)){if(e.k==='tank'||e.k==='ship'||e.k==='pod')continue;const i=cnt[e.k]=(cnt[e.k]??-1)+1,p=pos[e.k]&&pos[e.k](i);if(!p){e.gone=true;if(e.trail)e.trail.live=false;continue}e.pos=[S.x+s*p[0]+c*p[1],S.y+p[2],S.z+c*p[0]-s*p[1]];e.late=0;const v=p[3]||-60;e.vel=[s*v,0,c*v];e.f=[s*Math.sign(v),0,c*Math.sign(v)];e.r=[e.f[2],0,-e.f[0]]}hush()};
window.hush=()=>{G.bannerT=0};
window.near=(...ks)=>foes.filter(e=>!e.gone&&!(e.late>0)&&(!ks.length||ks.includes(e.k))).map(e=>[Math.hypot(e.pos[0]-S.x,e.pos[1]-S.y,e.pos[2]-S.z),e]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])[0];
window.hill=(x,z)=>Math.max(0,sim.top(x,z));
// fly towards a point: round the rock if it is in the way, otherwise put the cursor on it
window.fly=(p,o={})=>{const D=o.look||Math.min(700,S.spd*3),dx=p[0]-S.x,dz=p[2]-S.z,l=Math.hypot(dx,dz),want=Math.atan2(dx,dz),cl=(a,D)=>{for(let q=30;q<=D;q+=30)if(hill(S.x+Math.sin(a)*q,S.z+Math.cos(a)*q)>S.y+Math.sin(S.p)*q*.6-(o.gap||16))return false;return true};
 const fl=Math.max(...[40,100,180,280].map(q=>(hill(S.x+Math.sin(S.h)*q,S.z+Math.cos(S.h)*q)+(o.floor||26)-S.y)/q)),clear=cl(want,Math.min(D,l));let a=want;if(!clear){for(const k of [.15,.3,.5,.75,1.05,1.4,1.9]){const c=[want+k*(window.side||1),want-k*(window.side||1)].filter(a=>cl(a,D));if(c.length){if(c[0]!==want+k*(window.side||1))window.side=-(window.side||1);a=c[0];break}}}
 let [x,y,z]=see(p);if(!clear||z<0||o.steer){const yaw=ang(a-S.h);x=yaw*1.7;y=((p[1]-S.y)/Math.max(l,150)-S.p*.6)*1.6}if(fl>Math.tan(S.p)-.02)y=Math.max(y,Math.min(.9,.25+fl*1.6));point(x,y,o.k||.16);window.clearPath=clear;return clear};
})()`);
const src = fs.readFileSync(file, 'utf8'); await b.ev(`window.SHOTS=(()=>{${src}})();SHOTS.length`); const n = await b.ev('SHOTS.length'), names = JSON.parse(await b.ev('JSON.stringify(SHOTS.map(s=>s.name))')); let total = 0, marks = [];
const enc = f => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '60', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '10', '-pix_fmt', 'yuv420p', f], { stdio: ['pipe', 'inherit', 'inherit'] }); fs.mkdirSync(out, { recursive: true });
const t0 = Date.now(); for (let s = 0; s < n; s++) {
  if (want && !names.slice(s).some(x => want.includes(x))) break; const film = !want || want.includes(names[s]);
  const m = await b.ev(`(async()=>{const q=SHOTS[${s}];seed(${s}+(q.seed||0)+1);await q.set();const c=LOG.length;for(let i=0;i<14;i++){q.hold&&q.hold();game.frame(1e-4,16)}LOG.length=c;return [q.name,Math.round(q.dur*60)]})()`); marks.push([m[0], total, m[1]]); const ff = pre || !film ? null : enc(`${out}/${m[0]}.mp4`);
  for (let i = 0; i < m[1]; i++) {
    await b.ev(`(()=>{const q=SHOTS[${s}];q.pick||(sim.picks.length=0);q.step&&q.step(${i},${i}/60);game.frame(1/60,16)})()`); total++;
    if (film && (pre ? i % +every === 0 : true)) { const r = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: pre ? 80 : 97, optimizeForSpeed: true }), d = Buffer.from(r.result.data, 'base64'); if (pre) fs.writeFileSync(`${out}/${String(total).padStart(5, '0')}.jpg`, d); else if (!ff.stdin.write(d)) await new Promise(r => ff.stdin.once('drain', r)); }
  }
  if (ff) { fs.writeFileSync(`${out}/${m[0]}.json`, await b.ev(`JSON.stringify(LOG.slice(-${m[1]}))`)); ff.stdin.end(); await new Promise(r => ff.on('close', r)); }
  console.log(m[0], (total / 60).toFixed(1) + 's', await b.ev(`JSON.stringify({hp:Math.round(S.hp),dead:+S.dead.toFixed(1),score:G.score,kills:G.kills,foes:foes.length,y:Math.round(S.y),v:Math.round(S.spd*3.6)})`), Math.round((Date.now() - t0) / 1000) + 's spent');
}
console.log(JSON.stringify(marks)); console.log(b.logs.join('\n').slice(0, 1200)); b.close();
