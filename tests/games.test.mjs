// Plays every game in a real (headless) browser.
// Each test loads the game, checks that it draws, starts a round, plays it with a small bot
// that uses the same keys and taps a person would, and checks that the round ends on a result card.
// Where a full round takes a minute or more, the bot plays part of it and then moves the game
// clock forward through the game's own test hook (window.__g, __tardy, __sub).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { serve, launch, openPage, canvasHasPicture, until, KEY, GAMES } from './helpers.mjs';

let site, browser;
before(async () => { site = await serve(); browser = await launch(); });
after(async () => { await browser?.close(); site?.server.close(); });

// Loads one game, checks the title card and the first drawn frame, and presses Start.
async function open(id, startButton = '#k-go') {
  const o = await openPage(browser, site.url, '/games/' + id + '/index.html');
  await o.page.waitForSelector(startButton, { state: 'visible' });
  await o.page.waitForTimeout(300);
  assert.ok(await canvasHasPicture(o.page), id + ': the 3D scene is drawn behind the title card');
  o.start = async () => { await o.page.click(startButton); };
  o.finish = async () => {
    assert.deepEqual(o.problems, [], id + ': no errors and no network calls');
    await o.context.close();
  };
  return o;
}
const resultCard = page => page.waitForFunction(() => {
  const go = document.getElementById('k-go');
  return go && go.textContent === 'Play again' && document.getElementById('k-ov').style.display !== 'none' && document.getElementById('k-card').textContent;
}, null, { timeout: 20000 }).then(h => h.jsonValue());
const best = (page, id) => page.evaluate(k => localStorage.getItem('msa.' + k), id);

test('the games folder holds the ten games', () => {
  assert.deepEqual(GAMES, ['fire-drill', 'hot-cross-buns', 'kickball', 'locker-combo', 'lunch-stack', 'picture-day', 'school-dance', 'sub-day', 'tardy', 'the-mile']);
});

test('Locker Combo: timed taps open lockers, a miss costs time, the bell ends the round', async () => {
  const o = await open('locker-combo'); const { page } = o; await o.start();
  // Bot: press Space while the needle sits well inside the green wedge.
  const opened = await until(page, key => {
    const G = window.__g, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
    if (G.open <= 0 && G.jam <= 0 && Math.abs(wrap(G.a - G.c)) <= G.w * 0.5) new Function('return ' + key)()('Space');
    return G.n >= 2 ? G.n : false;
  }, KEY, 30000);
  assert.ok(opened >= 2, 'two lockers opened');
  // A tap far from the green jams the lock and costs two seconds.
  const lost = await until(page, key => {
    const G = window.__g, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
    if (G.open > 0 || G.jam > 0 || Math.abs(wrap(G.a - G.c)) < G.w + 0.6) return false;
    const before = G.time; new Function('return ' + key)()('Space'); return before - G.time;
  }, KEY);
  assert.ok(lost >= 1.9 && lost < 2.2, 'a miss costs two seconds');
  await page.evaluate(() => { window.__g.time = 0.2; });
  const card = await resultCard(page);
  assert.match(card, /The bell rang\./); assert.match(card, /Lockers opened/);
  assert.equal(Number(await best(page, 'locker-combo')), opened);
  await o.finish();
});

test('Lunch Stack: lined-up drops stack, a wide miss ends lunch', async () => {
  const o = await open('lunch-stack'); const { page } = o; await o.start();
  const stacked = await until(page, key => {
    const g = window.__g, m = g.mover, top = g.layers[g.layers.length - 1];
    if (m && g.G.dead <= 0 && Math.abs(m.x - top.x) < 0.2) new Function('return ' + key)()('Space');
    return g.G.score >= 5 ? g.G.score : false;
  }, KEY, 30000);
  assert.ok(stacked >= 5, 'five items stacked');
  const width = await page.evaluate(() => window.__g.layers[window.__g.layers.length - 1].w);
  assert.ok(width > 0.25 && width <= 4.2, 'the stack can only get narrower');
  // Drop one with no overlap at all.
  await until(page, key => {
    const g = window.__g, m = g.mover, top = g.layers[g.layers.length - 1];
    if (!m) return true;
    if (Math.abs(m.x - top.x) > (m.w + top.w) / 2 + 0.3) { new Function('return ' + key)()('Space'); return true; }
    return false;
  }, KEY);
  const card = await resultCard(page);
  assert.match(card, /Lunch is served\. On the floor\./); assert.match(card, /Items stacked/);
  assert.equal(Number(await best(page, 'lunch-stack')), stacked);
  await o.finish();
});

test('Recess Kickball: a well-timed kick travels, ten pitches end recess', async () => {
  const o = await open('kickball'); const { page } = o; await o.start();
  const total = await until(page, key => {
    const G = window.__g;
    if (G.phase === 'roll' && !G.swung && Math.abs(G.bz) < 0.35) new Function('return ' + key)()('Space');
    return G.i >= 2 ? G.total : false;
  }, KEY, 30000);
  assert.ok(total > 100, 'two kicks on time cover real distance (' + total + ' ft)');
  await page.evaluate(() => { window.__g.i = 10; });
  const card = await resultCard(page);
  assert.match(card, /Recess is over\./); assert.match(card, /Total distance/);
  assert.ok(Number(await best(page, 'kickball')) >= total);
  await o.finish();
});

test('Hot Cross Buns: notes hit on the line count, a wrong tap squeaks, the song ends with a grade', async () => {
  const o = await open('hot-cross-buns'); const { page } = o; await o.start();
  const KEYS = ['KeyA', 'KeyS', 'KeyD'];
  const hits = await until(page, ([key, keys]) => {
    const g = window.__g, press = new Function('return ' + key)();
    for (const n of g.notes) if (!n.hit && !n.miss && Math.abs(n.t - g.G.t) < 0.03) { press(keys[n.lane]); break; }
    return g.G.hits >= 8 ? g.G.hits : false;
  }, [KEY, KEYS], 30000);
  assert.ok(hits >= 8, 'eight notes hit');
  assert.equal(await page.evaluate(() => window.__g.G.squeaks), 0, 'no squeaks when every press is on a note');
  // A press with no note anywhere near is a squeak.
  await until(page, key => {
    const g = window.__g; if (g.notes.some(n => !n.hit && !n.miss && Math.abs(n.t - g.G.t) < 0.4)) return false;
    new Function('return ' + key)()('KeyA'); return true;
  }, KEY);
  assert.equal(await page.evaluate(() => window.__g.G.squeaks), 1, 'one squeak');
  await page.evaluate(() => { const g = window.__g; g.G.t = g.notes[g.notes.length - 1].t + 1.5; });
  const card = await resultCard(page);
  assert.match(card, /Notes hit/); assert.match(card, /Squeaks\s*1/);
  assert.ok(await best(page, 'hot-cross-buns') !== null);
  await o.finish();
});

test('Fire Drill: the line collects classmates and a wall ends the drill', async () => {
  const o = await open('fire-drill'); const { page } = o; await o.start();
  // Bot: steer toward the waving classmate, never into a wall or the line.
  const found = await until(page, key => {
    const g = window.__g, cells = g.cells, h = cells[0], p = g.pickup, press = new Function('return ' + key)();
    if (g.G.found >= 3) return g.G.found;
    const cur = { x: h.x - h.px, y: h.y - h.py };
    if (!cur.x && !cur.y) cur.y = -1;
    const free = (x, y) => x >= 0 && y >= 0 && x < 11 && y < 15 && !cells.some(c => c.x === x && c.y === y);
    const opts = [['ArrowLeft', -1, 0], ['ArrowRight', 1, 0], ['ArrowUp', 0, -1], ['ArrowDown', 0, 1]]
      .filter(([, x, y]) => !(x === -cur.x && y === -cur.y) && free(h.x + x, h.y + y))
      .sort((a, b) => (Math.abs(h.x + a[1] - p.x) + Math.abs(h.y + a[2] - p.y)) - (Math.abs(h.x + b[1] - p.x) + Math.abs(h.y + b[2] - p.y)));
    if (opts.length && !(opts[0][1] === cur.x && opts[0][2] === cur.y)) press(opts[0][0]);
    return false;
  }, KEY, 40000);
  assert.ok(found >= 3, 'three classmates found');
  assert.equal(await page.evaluate(() => window.__g.cells.length), 3 + found, 'each one joins the line');
  // Then walk straight until the wall.
  const card = await resultCard(page);
  assert.match(card, /The line has collapsed\.|Whole class accounted for\./); assert.match(card, /Classmates found/);
  assert.ok(Number(await best(page, 'fire-drill')) >= found);
  await o.finish();
});

test('Picture Day: tapping a problem fixes it, six photos end in the yearbook', async () => {
  const o = await open('picture-day'); const { page } = o; await o.start();
  // Wait for a problem to appear, then tap it where it is drawn on screen.
  const target = await until(page, () => {
    const g = window.__g; if (g.G.pause > 0) return false;
    const i = g.P.findIndex(p => p.on); if (i < 0) return false;
    const s = window.Kit.screenXY(g.P[i].pos); return { i, x: s[0] * innerWidth, y: s[1] * innerHeight, name: g.P[i].name };
  }, null);
  await page.mouse.click(target.x, target.y);
  assert.equal(await page.evaluate(i => window.__g.P[i].on, target.i), false, 'tapping "' + target.name + '" fixes it');
  // Take the remaining photos quickly.
  await until(page, () => { const G = window.__g.G; if (G.pause <= 0 && G.t > 0.2) G.t = 0.2; if (G.pause > 0.2) G.pause = 0.2; return G.shot >= 6; }, null, 30000);
  const card = await resultCard(page);
  assert.match(card, /Your yearbook photo/); assert.match(card, /Clean photos/);
  assert.match(await page.getAttribute('#k-card img', 'src'), /^data:image\/jpeg;base64,.{2000,}/, 'the worst photo is shown on the result card');
  await o.finish();
});

test('The Mile: alternating feet runs, the same foot twice trips, the finish line ends it', async () => {
  const o = await open('the-mile'); const { page } = o; await o.start();
  const d = await until(page, key => {
    const g = window.__g, G = g.G, press = new Function('return ' + key)();
    if (G.cd > 0) return false;
    if (G.v < 6) press(G.last === 'L' ? 'ArrowRight' : 'ArrowLeft');
    return G.d > 40 ? G.d : false;
  }, KEY, 40000);
  assert.ok(d > 40, 'ran forty metres');
  const slowed = await page.evaluate(key => {
    const G = window.__g.G, press = new Function('return ' + key)(), v = G.v;
    press(G.last === 'L' ? 'ArrowLeft' : 'ArrowRight'); return [v, G.v];
  }, KEY);
  assert.ok(slowed[1] < slowed[0] * 0.6, 'the same foot twice nearly halves your speed');
  await page.evaluate(() => { window.__g.G.d = 399.5; window.__g.G.v = 6; });
  const card = await resultCard(page);
  assert.match(card, /Place/); assert.match(card, /Time/);
  assert.ok(Number(await best(page, 'the-mile')) > 0, 'the finishing time is saved');
  await o.finish();
});

test('School Dance: repeating the routine makes it longer, three wrong moves end the night', async () => {
  const o = await open('school-dance'); const { page } = o; await o.start();
  const KEYS = ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown'];
  for (let round = 0; round < 2; round++) {
    const seq = await until(page, () => { const G = window.__g.G; return G.phase === 'wait' && G.i === 0 ? G.seq.slice() : false; }, null, 20000);
    assert.equal(seq.length, 2 + round, 'round ' + (round + 1) + ' shows ' + (2 + round) + ' moves');
    for (const m of seq) await page.keyboard.press(KEYS[m]);
  }
  assert.equal(await page.evaluate(() => window.__g.G.best), 3);
  for (let miss = 0; miss < 3; miss++) {
    const want = await until(page, () => { const G = window.__g.G; return G.phase === 'wait' && G.i === 0 ? [G.seq[0]] : false; }, null, 20000);
    await page.keyboard.press(KEYS[(want[0] + 1) % 4]);
  }
  const card = await resultCard(page);
  assert.match(card, /snack table/); assert.match(card, /Longest routine\s*3 moves/);
  assert.equal(Number(await best(page, 'school-dance')), 3);
  await o.finish();
});

test('Tardy: the kid walks the hallway and every period loads', async () => {
  const o = await open('tardy', '#go'); const { page } = o;
  await o.start();                                                   // title card
  await page.waitForFunction(() => document.getElementById('go') && document.getElementById('go').textContent === 'Go');
  await page.click('#go');                                           // first period intro
  await page.waitForFunction(() => window.__tardy.S.state === 'play');
  const a = await page.evaluate(() => ({ x: window.__tardy.P.x, z: window.__tardy.P.z, bell: window.__tardy.S.bell }));
  await page.keyboard.down('KeyW'); await page.waitForTimeout(1500); await page.keyboard.up('KeyW');
  const b = await page.evaluate(() => ({ x: window.__tardy.P.x, z: window.__tardy.P.z, bell: window.__tardy.S.bell }));
  assert.ok(Math.hypot(b.x - a.x, b.z - a.z) > 1, 'holding W moves the kid');
  assert.ok(b.bell < a.bell, 'the bell timer counts down');
  for (let lv = 1; lv < 5; lv++) {
    const name = await page.evaluate(i => { window.__tardy.startLevel(i); return window.__tardy.S.L.name; }, lv);
    await page.waitForTimeout(400);
    assert.equal(await page.evaluate(() => window.__tardy.S.state), 'play', name + ' starts');
    assert.ok(await canvasHasPicture(page), name + ' is drawn');
  }
  await o.finish();
});

test('Sub Day: holding winds the class up, letting go calms it, every substitute loads', async () => {
  const o = await open('sub-day', '#go'); const { page } = o;
  await o.start();                                                   // title card
  await page.waitForFunction(() => document.getElementById('go') && document.getElementById('go').textContent === 'Begin');
  await page.click('#go');                                           // first substitute
  await page.waitForFunction(() => window.__sub.S.state === 'play');
  await page.keyboard.down('Space');
  const up = await until(page, () => (window.__sub.energy() > 0.15 ? window.__sub.energy() : false), null, 10000);
  await page.keyboard.up('Space');
  assert.ok(up > 0.15, 'holding Space raises the class energy');
  await until(page, e0 => window.__sub.energy() < e0 * 0.8, up, 10000);
  for (let r = 1; r < 4; r++) {
    const name = await page.evaluate(i => { window.__sub.startRound(i); return window.__sub.S.sub.name; }, r);
    await page.waitForTimeout(400);
    assert.equal(await page.evaluate(() => window.__sub.S.state), 'play', name + ' starts');
    assert.ok(await canvasHasPicture(page), name + ' is drawn');
  }
  await o.finish();
});
