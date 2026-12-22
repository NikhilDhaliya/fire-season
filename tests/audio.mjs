// Renders the sound offline and measures it: loudness, peaks, and the note of the gun
import { open } from './cdp.mjs'; const b = await open({ port: 9394, w: 480, h: 270 }); await b.ready();
console.log(await b.ev(`(async()=>{game.manual=true;const sr=44100,dur=11,c=new OfflineAudioContext(1,sr*dur,sr),snd=game.sound;snd.render(c);const S={thr:.6,burn:0,spd:130,skim:0,dead:0,guns:false,piloted:true,pourK:0,time:0};
 const ev={3.4:[{boom:300,size:1.1}],4.6:[{boom:200,size:2.5}],5.8:[{boom:900,size:9}],8:['launch'],8.12:['launch'],8.24:['launch'],9.2:['ready'],10:['crash',{boom:60,size:3}]};
 for(let i=1;i<dur*20;i++){const t=i/20;c.suspend(t).then(()=>{S.guns=t>1&&t<2.8;const k=Object.keys(ev).find(k=>Math.abs(k-t)<.026&&!ev[k].done);let e=[];if(k){e=ev[k];ev[k].done=1}snd.update(S,e);c.resume()})}
 const d=(await c.startRendering()).getChannelData(0);const out=[];for(let s=0;s<dur*2;s++){let r=0,p=0,z=0;for(let i=s*sr/2;i<(s+1)*sr/2;i++){r+=d[i]*d[i];p=Math.max(p,Math.abs(d[i]));if(i&&d[i]*d[i-1]<0)z++}out.push((s/2).toFixed(1)+'s rms '+Math.sqrt(r/(sr/2)).toFixed(3)+' peak '+p.toFixed(2)+' zc '+z)}
 // the note of the gun: strongest repeat between 60 and 140 Hz
 let best=0,bl=0;const a=Math.round(1.5*sr);for(let l=Math.round(sr/140);l<sr/60;l++){let q=0;for(let i=0;i<sr*.5;i++)q+=d[a+i]*d[a+i+l];if(q>best){best=q;bl=l}}return out.join('\\n')+'\\ngun note '+(sr/bl).toFixed(1)+' per second'})()`)); console.log(b.logs.join('\n').slice(0, 600)); b.close();
