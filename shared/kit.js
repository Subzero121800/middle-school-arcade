// Kit: the small shared engine behind the arcade games.
// It sets up three.js, the HUD, cards, input, sound and the frame loop,
// so each game file holds only its own rules. See docs/ADDING-GAMES.md.
(() => {
'use strict';
const K = window.Kit = {};
const $ = id => document.getElementById(id);
K.rnd = (a, b) => a + Math.random() * (b - a);
K.pick = a => a[Math.random() * a.length | 0];
K.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
K.smooth = (a, b, x) => { const t = K.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
K.state = 'menu'; K.t = 0; K.down = false; K.px = 0.5; K.py = 0.5; K.shakeAmt = 0; K.keys = {};

// ---------- setup ----------
K.init = o => {
  o = o || {};
  const r = K.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: !!o.snapshot });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  document.body.prepend(r.domElement);
  K.scene = new THREE.Scene(); K.scene.background = new THREE.Color(o.bg == null ? 0x9fd3ff : o.bg);
  K.cam = new THREE.PerspectiveCamera(55, 1, 0.1, 400);
  K.camBase = new THREE.Vector3(); K.camOff = new THREE.Vector3();
  K.look = new THREE.Vector3().fromArray(o.look || [0, 1, 0]);
  const fit = () => {
    r.setSize(innerWidth, innerHeight);
    const c = K.cam, p = innerWidth / innerHeight < 1;
    c.aspect = innerWidth / innerHeight; c.fov = p ? (o.fovP || 68) : (o.fovL || 52);
    K.camBase.fromArray(p ? (o.camP || [0, 10, 16]) : (o.camL || [0, 8, 13]));
    c.updateProjectionMatrix(); K.portrait = p;
  };
  addEventListener('resize', fit); fit();
  K.hemi = new THREE.HemisphereLight(0xffffff, 0x8a8f99, o.light == null ? 0.85 : o.light); K.scene.add(K.hemi);
  K.sun = new THREE.DirectionalLight(0xffffff, 0.5); K.sun.position.set(-8, 16, 10); K.scene.add(K.sun);
  if (o.accent) document.documentElement.style.setProperty('--accent', o.accent);
  const hud = document.createElement('div'); hud.id = 'k-hud';
  hud.innerHTML = '<div id="k-top"><span id="k-title"></span><span id="k-main"></span></div><div id="k-right"></div><div id="k-sub"></div>' +
    '<div id="k-status"></div><div id="k-toast"></div><div id="k-bottom"><div id="k-hint"></div><div id="k-btns"></div>' +
    '<div id="k-barw"><div id="k-barl"></div><div id="k-bar"><i id="k-barf"></i></div></div></div>';
  document.body.appendChild(hud);
  const fl = document.createElement('div'); fl.id = 'k-flash'; document.body.appendChild(fl);
  const ov = document.createElement('div'); ov.id = 'k-ov'; ov.innerHTML = '<div id="k-card"></div>'; document.body.appendChild(ov);
  bindInput();
  return K;
};

// ---------- building blocks ----------
K.mat = c => new THREE.MeshLambertMaterial({ color: c });
K.box = (w, h, d, c, x, y, z, parent) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), K.mat(c));
  m.position.set(x || 0, y || 0, z || 0); (parent || K.scene).add(m); return m;
};
K.canvasTex = (w, h, draw) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d')); return new THREE.CanvasTexture(c);
};
K.emoji = (ch, size) => {
  const t = K.canvasTex(128, 128, g => { g.font = '96px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 64, 72); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true })); s.scale.set(size || 1, size || 1, 1); return s;
};
K.label = (text, bg, fg, size) => {
  const t = K.canvasTex(512, 128, g => {
    g.fillStyle = bg || '#1c1917'; g.fillRect(0, 0, 512, 128);
    g.fillStyle = fg || '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    let px = 72; g.font = 'bold ' + px + 'px sans-serif';
    while (px > 24 && g.measureText(text).width > 472) { px -= 4; g.font = 'bold ' + px + 'px sans-serif'; }
    g.fillText(text, 256, 68);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t })); s.scale.set((size || 1) * 4, size || 1, 1); return s;
};
K.floor = (w, d, c1, c2, rx, rz) => {
  const t = K.canvasTex(128, 128, g => { g.fillStyle = c1; g.fillRect(0, 0, 128, 128); g.fillStyle = c2; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64); });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx || w / 4, rz || d / 4);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshLambertMaterial({ map: t }));
  m.rotation.x = -Math.PI / 2; K.scene.add(m); return m;
};
const SKIN = [0xf2c9a1, 0xd9a066, 0x8d5a3b, 0xf7dcc0, 0xb97a4e], HAIR = [0x2b1b12, 0x111111, 0x6b4423, 0xc9a227, 0x7a2e1c];
K.SHIRTS = [0xf59e0b, 0x10b981, 0xec4899, 0x8b5cf6, 0x14b8a6, 0xf97316, 0x3b82f6, 0xe11d48];
// A blocky kid. Front faces +z. userData holds arms, legs and head for animation.
K.person = (shirt, scale, o) => {
  o = o || {}; const g = new THREE.Group(), skin = o.skin || K.pick(SKIN);
  K.box(0.7, 0.8, 0.45, shirt == null ? K.pick(K.SHIRTS) : shirt, 0, 1.0, 0, g);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), K.mat(skin)); head.position.y = 1.72; g.add(head);
  K.box(0.6, 0.2, 0.6, o.hair || K.pick(HAIR), 0, 1.98, -0.03, g);
  K.box(0.09, 0.09, 0.05, 0x111111, -0.12, 1.76, 0.3, g); K.box(0.09, 0.09, 0.05, 0x111111, 0.12, 1.76, 0.3, g);
  const legs = [-1, 1].map(s => { const l = new THREE.Group(); l.position.set(s * 0.18, 0.6, 0); K.box(0.26, 0.6, 0.3, o.pants || 0x1f2a44, 0, -0.3, 0, l); g.add(l); return l; });
  const arms = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * 0.45, 1.36, 0); K.box(0.18, 0.65, 0.18, skin, 0, -0.3, 0, a); g.add(a); return a; });
  g.userData = { arms, legs, head }; g.scale.setScalar(scale || 1);
  return g;
};
K.run = (g, phase, amt) => {
  const s = Math.sin(phase) * amt, u = g.userData;
  u.legs[0].rotation.x = s; u.legs[1].rotation.x = -s; u.arms[0].rotation.x = -s; u.arms[1].rotation.x = s;
};
const v3 = new THREE.Vector3();
// World position to screen position, both axes 0..1 from the top left.
K.screenXY = p => { v3.copy(p).project(K.cam); return [(v3.x + 1) / 2, (1 - v3.y) / 2]; };

// ---------- sound (all generated, no audio files) ----------
let AC = null;
K.audio = () => {
  try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { AC = null; }
  return AC;
};
K.beep = (f, d, type, v, slide) => {
  if (!AC) return;
  try {
    const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
    o.type = type || 'square'; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.linearRampToValueAtTime(Math.max(40, f + slide), t + d);
    g.gain.setValueAtTime(v || 0.07, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d);
  } catch (e) {}
};
K.sfx = {
  good: () => { K.beep(660, 0.08); setTimeout(() => K.beep(990, 0.12), 80); },
  great: () => { [660, 880, 1320].forEach((f, i) => setTimeout(() => K.beep(f, 0.12, 'triangle', 0.12), i * 70)); },
  bad: () => K.beep(200, 0.3, 'sawtooth', 0.1, -120),
  tick: () => K.beep(1200, 0.04, 'square', 0.04),
  pop: () => K.beep(500, 0.08, 'triangle', 0.12, 400),
  whistle: () => K.beep(2100, 0.45, 'square', 0.06, 200),
  bell: () => { for (let i = 0; i < 6; i++) setTimeout(() => K.beep(i % 2 ? 880 : 1100, 0.12, 'triangle', 0.12), i * 110); }
};

// ---------- HUD and cards ----------
const last = {};
// Kit.set({ title, main, right, sub, status, statusColor, hint, bar, barLabel }). bar is 0..1, or null to hide it.
K.set = o => {
  for (const k in o) {
    const v = o[k]; if (last[k] === v) continue; last[k] = v;
    if (k === 'bar') { $('k-barw').style.display = v == null ? 'none' : 'block'; if (v != null) $('k-barf').style.width = K.clamp(v, 0, 1) * 100 + '%'; }
    else if (k === 'barLabel') $('k-barl').textContent = v;
    else if (k === 'statusColor') $('k-status').style.color = v;
    else { const e = $('k-' + k); if (e) e.textContent = v == null ? '' : v; }
  }
};
let toastT = null;
K.toast = (msg, ms) => {
  const e = $('k-toast'); e.textContent = msg; e.style.opacity = 1;
  clearTimeout(toastT); toastT = setTimeout(() => { e.style.opacity = 0; }, ms || 2000);
};
K.flash = () => { const f = $('k-flash'); f.style.transition = 'none'; f.style.opacity = 1; setTimeout(() => { f.style.transition = ''; f.style.opacity = 0; }, 60); };
K.shake = a => { K.shakeAmt = Math.max(K.shakeAmt, a); };
K.card = (html, label, fn) => {
  K.state = 'card'; K.down = false; $('k-hud').style.display = 'none';
  const solo = window.parent === window;
  $('k-card').innerHTML = html + '<button id="k-go">' + label + '</button>' + (solo ? '<a id="k-back" href="../../index.html">All games</a>' : '');
  $('k-ov').style.display = 'flex';
  $('k-go').onclick = () => { K.audio(); fn(); };
};
K.play = () => { $('k-ov').style.display = 'none'; $('k-hud').style.display = 'block'; K.down = false; K.state = 'play'; };
const rowsHtml = rows => rows && rows.length ? '<table>' + rows.map(r => '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>').join('') + '</table>' : '';
// Kit.menu({ id, title, pitch, text, how: [[label, value]], start }) shows the title card.
K.menu = o => {
  K.meta = o; K.set({ title: o.title });
  K.card('<h1>' + o.title + '</h1><p><b>' + o.pitch + '</b></p>' + (o.text ? '<p>' + o.text + '</p>' : '') + rowsHtml(o.how), o.go || 'Start', o.start);
};
// Kit.best keeps a high score in this browser. lower = true when a smaller score is better.
K.best = (key, score, lower) => {
  let b = null;
  try {
    const v = localStorage.getItem('msa.' + key); if (v != null) b = +v;
    if (score != null && (b == null || (lower ? score < b : score > b))) { b = score; localStorage.setItem('msa.' + key, String(b)); }
  } catch (e) { if (b == null) b = score; }
  return b;
};
// Kit.over({ title, text, rows, score, lower, fmt, img }) shows the result card with Play again.
K.over = o => {
  const m = K.meta || {}, rows = (o.rows || []).slice();
  if (o.score != null) { const b = K.best(m.id || m.title, o.score, o.lower); rows.push(['Best', o.fmt ? o.fmt(b) : b]); }
  K.card('<h2>' + o.title + '</h2>' + (o.img ? '<img src="' + o.img + '" alt="">' : '') + (o.text ? '<p>' + o.text + '</p>' : '') + rowsHtml(rows), 'Play again', m.start);
};
// Kit.buttons([{ label, bg, keys: ['ArrowLeft'] }], fn) adds big buttons above the bottom bar.
let btnKeys = {}, btnFn = null;
K.buttons = (list, fn) => {
  const w = $('k-btns'); w.innerHTML = ''; btnKeys = {}; btnFn = fn;
  list.forEach((b, i) => {
    const e = document.createElement('button'); e.textContent = b.label; e.style.background = b.bg || '#334155';
    e.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); if (K.state === 'play') { K.audio(); fn(i); } });
    w.appendChild(e); (b.keys || []).forEach(c => { btnKeys[c] = i; });
  });
};

// ---------- input ----------
// Games may set: Kit.onDown(x, y), Kit.onUp(), Kit.onSwipe('L' | 'R' | 'U' | 'D'), Kit.onKey(code).
function bindInput() {
  let sx = 0, sy = 0, swiped = false;
  addEventListener('pointerdown', e => {
    if (K.state !== 'play' || (e.target.closest && e.target.closest('button'))) return;
    K.audio(); K.down = true; sx = e.clientX; sy = e.clientY; swiped = false;
    K.px = e.clientX / innerWidth; K.py = e.clientY / innerHeight;
    if (K.onDown) K.onDown(K.px, K.py);
  });
  addEventListener('pointermove', e => {
    K.px = e.clientX / innerWidth; K.py = e.clientY / innerHeight;
    if (K.down && !swiped && K.onSwipe) {
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.hypot(dx, dy) > 22) { swiped = true; K.onSwipe(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); }
    }
  });
  const up = () => { if (K.down) { K.down = false; if (K.onUp) K.onUp(); } };
  addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('blur', up);
  addEventListener('contextmenu', e => e.preventDefault());
  const DIR = { ArrowLeft: 'L', KeyA: 'L', ArrowRight: 'R', KeyD: 'R', ArrowUp: 'U', KeyW: 'U', ArrowDown: 'D', KeyS: 'D' };
  addEventListener('keydown', e => {
    if (/Arrow|Space/.test(e.code)) e.preventDefault();
    if (e.repeat) return;
    K.keys[e.code] = true;
    if (K.state !== 'play') { if (e.code === 'Enter' && $('k-go')) $('k-go').click(); return; }
    K.audio();
    if (btnFn && btnKeys[e.code] != null) return btnFn(btnKeys[e.code]);
    if (K.onKey) K.onKey(e.code);
    if (K.onSwipe && DIR[e.code]) K.onSwipe(DIR[e.code]);
  });
  addEventListener('keyup', e => { K.keys[e.code] = false; });
}

// ---------- frame loop ----------
// update(dt, t) runs only while playing. animate(dt, t) runs every frame, so menus stay alive.
K.loop = (update, animate) => {
  let prev = performance.now();
  const frame = now => {
    const dt = Math.min(0.05, (now - prev) / 1000); prev = now; K.t += dt;
    if (K.state === 'play') update(dt, K.t);
    if (animate) animate(dt, K.t);
    const c = K.cam; c.position.copy(K.camBase).add(K.camOff);
    if (K.shakeAmt > 0) { K.shakeAmt = Math.max(0, K.shakeAmt - dt); c.position.x += K.rnd(-1, 1) * K.shakeAmt * 0.5; c.position.y += K.rnd(-1, 1) * K.shakeAmt * 0.5; }
    v3.copy(K.look).add(K.camOff); c.lookAt(v3);
    K.renderer.render(K.scene, c);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
};
})();
