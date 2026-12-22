// Pictures of every screen: node screens.mjs port w h dpr name [touch]
import { open } from './cdp.mjs';
const [,, port, w, h, dpr, n, touch] = process.argv, b = await open({ w: +w, h: +h, dpr: +dpr, mobile: !!touch, port: +port });
const at = id => b.ev(`(()=>{const r=document.getElementById('${id}').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`);
const press = async id => { const [x, y] = await at(id); if (touch) { await b.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await b.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); } else for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await b.send('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1 }); };
const run = k => b.ev(`(()=>{for(let i=0;i<${k};i++)game.frame(1/60,16)})()`);
await b.sleep(650); await b.shot(n + '-0load.png'); await b.ready(); await b.sleep(1900); await b.shot(n + '-1title.png');
await press('keys'); await b.sleep(450); await b.shot(n + '-2controls.png'); await press('mGo'); await b.sleep(300);
await press('go'); await b.sleep(200); await b.ev('game.manual=true;0'); await run(150); await b.sleep(1500); await b.shot(n + '-3start.png');
await run(130); await b.ev(`(()=>{const G=game.sim.G;G.combo=6;G.comboT=4;G.score=112480;game.S.water=0;game.sim.take('storm');game.sim.take('over');game.sim.take('guns');game.sim.houses.slice(0,3).forEach(o=>o.fire=.2)})()`); await run(24); await b.shot(n + '-4play.png');
await b.ev("document.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',bubbles:true}));0"); await b.sleep(450); await b.shot(n + '-5pause.png'); await press('mGo'); await b.sleep(300);
await b.ev("game.sim.G.wave=4;game.sim.G.combo=0;game.sim.foes.length=0;game.sim.wave();0"); await run(40); await b.shot(n + '-6ship.png');
await b.ev("game.sim.houses.forEach(o=>o.fire=99);0"); await run(60); await b.sleep(2100); await b.shot(n + '-7over.png'); console.log(n, 'sound on', await b.ev('game.sound.on'), 'logs', b.logs.join('\n').slice(0, 600)); b.close();
