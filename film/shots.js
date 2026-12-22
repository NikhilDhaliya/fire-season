// The launch clip: eight moments of real play flown by a scripted pilot, then the title screen
const run = (x, y, z, h) => [x + Math.sin(h) * 5000, y + 10, z + Math.cos(h) * 5000], gap = (n, x, y, z, h) => ({ name: 'gap' + n, dur: 4, set() { begin(); clear(); G.wave = 2; place(x, y, z, h); S.spd = 320; S.burn = 1; window.side = 1; window.to = run(x, y, z, h); hush(); game.frame(2, 16); place(x, y, z, h); S.spd = 320; S.burn = 1; S.burnHeld = true; },
  step(i) { S.burnHeld = true; fly(to, { gap: 18 }); if (i === 66) sim.roll(-1); } });
return [
  { name: 'title', dur: 2.8, async set() { game.frame(2, 16); await new Promise(r => setTimeout(r, 900)); } },
  gap(1, 8307, 94, 10724, 1.274),
  { name: 'ram', dur: 1.9, set() { clear(); place(7060, 210, 700, .03); S.spd = 320; S.burn = 1; squad(4, { drone: i => i < 9 && [330 + (i / 3 | 0) * 170, (i % 3 - 1) * 26, (i % 3 === 1 ? 4 : 14), -30] }); }, step() { S.burnHeld = true; const e = near('drone'); if (e && see(e.pos)[2] > 0) fly(e.pos, { k: .3 }); else point(0, 0); } },
  { name: 'dogfight', dur: 3.8, set() { clear(); place(7060, 170, 2300, .1); squad(4, { drone: i => [700 + i * 55, (i % 5 - 2) * 70, 20 + (i % 3) * 30], raider: i => i < 4 && [900 + i * 120, (i - 1.5) * 130, 60] }); },
    step(i) { const e = near(); if (e) fly(e.pos, { k: .22 }); S.guns = !!e; S.salvo = i > 60 && i < 200; } },
  { name: 'flip', dur: 1.75, set() { clear(); place(7300, 240, 2700, .05); squad(4, { raider: i => i < 5 && [470 + i * 70, (i - 2) * 55, 10 + (i % 2) * 20, -150], drone: i => i < 7 && [650 + i * 50, (i - 3) * 60, 10, -120] }); },
    step(i) { const e = near('raider') || near(); if (i === 34) sim.loop(); if (e && i < 30) fly(e.pos, { k: .25 }); else point(0, .04); S.guns = i < 28 || i > 104; } },
  { name: 'storm', dur: 3.2, pick: true, set() { clear(); place(6900, 260, 2500, .12); squad(4, { drone: i => [600 + (i % 4) * 160, (i % 8 - 3.5) * 110, -20 + (i % 3) * 60], raider: i => i < 3 && [900, (i - 1) * 220, 90] }); sim.picks.push({ k: 'storm', p: [S.x + Math.sin(S.h) * 150, S.y + 6, S.z + Math.cos(S.h) * 150], t: 1 }); },
    step(i) { point(0, .04); S.guns = i > 60; if (i > 60) sim.picks.length = 0; } },
  { name: 'ship', dur: 4, set() { clear(); G.wave = 4; place(7000, 400, 1000, 0); G.rest = 0; fast(1); hush(); for (const e of foes) if (e.k === 'drone' || e.k === 'raider') e.gone = true; const e = foes.find(e => e.k === 'ship'); e.pos = [7050, 420, 2500]; e.vel = [0, 0, 20]; e.f = [0, 0, 1]; e.r = [1, 0, 0]; G.rest = 99; place(6180, 395, 2170, 1.2); for (const e of foes) if (e.k === 'pod') { if (e.seat[0] > 0) e.gone = true; else e.hp *= .10; } },
    step(i) { hush(); const e = near('pod'), q = near('ship'); if (e) fly(e.pos, { k: .2 }); else if (q) fly([q.pos[0], q.pos[1] + 40, q.pos[2] - 120], { k: .1 }); if (q && Math.hypot(q.pos[0] - S.x, q.pos[2] - S.z) < 200) point(-.6, .8, .3); S.guns = !!e; S.salvo = !!e && i > 20; } },
  { name: 'ship2', dur: 2.3, set() { const e = foes.find(e => e.k === 'ship'); place(7060, 700, 9000, 0); S.inv = 99; for (let i = 0; i < 400 && !(e.dying < .75); i++) { place(7060, 700, 9000, 0); S.inv = 9; fast(1 / 60); } const p = e.pos; place(p[0] - 520, p[1] + 25, p[2] - 330, Math.atan2(520, 330)); window.shipAt = p.slice(); hush(); },
    step(i) { hush(); S.inv = 0; if (i < 60) fly(shipAt, { k: .1 }); else point(.35, .55, .06); } },
  { name: 'bomb', dur: 5.9, set() { clear(); G.wave = 6; place(7060, 330, 2100, 0); G.big = 1; squad(4, { drone: i => i < 12 && [430 + (i % 4) * 50, (i % 6 - 2.5) * 50, -230 + (i % 3) * 30, -5] }); },
    step(i) { hush(); if (i === 6) sim.release(); if (i === 12) sim.flip(); S.burnHeld = i > 50 && i < 132; if (i === 146) sim.flip(); point(0, i > 200 ? .10 : .05); } },
  { name: 'skim', dur: 1.5, set() { clear(); place(7060, 8, 2500, 0); S.water = .2; fast(.6, () => point(0, -.3)); }, step(i) { point(.05, -.3); hush(); } },
  { name: 'water', dur: 3.4, set() { clear(); const F = game.world.fire, L = []; for (let x = 6500; x < 8300; x += 16) for (let z = 5500; z < 6700; z += 16) if (F.lit(x, z)) L.push([x, z]); window.lit = (a, b) => { const q = L.filter(p => p[0] > S.x + a && p[0] < S.x + b); if (!q.length) return null; q.sort((u, v) => u[1] - v[1]); return q[q.length >> 1]; }; const x0 = Math.min(...L.map(p => p[0])), p = L.find(q => q[0] === x0); place(x0 - 60, 105 + hill(x0, p[1]) * .5, p[1] - 60, 1.35); S.water = 1; },
    step(i) { const q = lit(90, 260) || lit(0, 900); if (q) fly([q[0], hill(q[0], q[1]) + 60, q[1]], { steer: 1, floor: 48, k: .1 }); S.pouring = i > 14; hush(); } },
  { name: 'crash', dur: 2.5, set() { clear(); place(6070, 150, 2960, 0); S.burnHeld = true; S.spd = 300; S.burn = 1; }, step(i) { S.burnHeld = true; point(0, 0); } },
];
