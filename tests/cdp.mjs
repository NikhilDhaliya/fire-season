// A small headless Chrome driver over the DevTools protocol, with no packages. CHROME = another browser, GAME_URL = test a hosted copy.
import { spawn } from 'child_process'; import fs from 'fs'; import os from 'os';
const S = os.tmpdir() + '/fire-season-tests'; fs.mkdirSync(S, { recursive: true });       // browser profiles and pictures
export async function open({ w = 1600, h = 900, dpr = 1, port = 9391, mobile = false, url = process.env.GAME_URL || new URL('../index.html', import.meta.url).href } = {}) {
  const ch = spawn(process.env.CHROME || (process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'google-chrome'), ['--headless=new', '--no-first-run', `--user-data-dir=${S}/prof${port}`, '--ignore-gpu-blocklist', ...(process.platform === 'linux' ? ['--use-angle=gl-egl'] : []), `--remote-debugging-port=${port}`, `--window-size=${w},${h}`, '--hide-scrollbars', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
  for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { ch.kill(); process.exit(1); }); process.on('exit', () => ch.kill());
  let t; for (let i = 0; i < 60; i++) { try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page'); if (t) break; } catch { } await new Promise(r => setTimeout(r, 200)); }
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const wait = new Map(), logs = [];
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { wait.get(d.id)?.(d); wait.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') logs.push('EXC ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text)); else if (d.method === 'Runtime.consoleAPICalled') logs.push(d.params.type + ' ' + d.params.args.map(a => a.value ?? a.description).join(' ')); else if (d.method === 'Log.entryAdded') logs.push('LOG ' + d.params.entry.text); };
  const send = (method, params = {}) => new Promise(r => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  await send('Runtime.enable'); await send('Page.enable'); await send('Log.enable'); await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile });
  if (mobile) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await send('Page.navigate', { url });
  const ev = async e => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || 'eval'); return r.result?.result?.value; };
  const shot = async f => { const r = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${S}/${f}`, Buffer.from(r.result.data, 'base64')); };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const ready = async () => { for (let i = 0; i < 150; i++) { if (await ev('!!document.body && document.body.classList.contains("ready")')) return true; await sleep(200); } console.log('NOT READY', await ev('document.getElementById("status").textContent'), logs.join('\n').slice(0, 1800)); ch.kill(); process.exit(1); };
  return { send, ev, shot, logs, sleep, ready, close: () => { ws.close(); ch.kill(); } };
}
