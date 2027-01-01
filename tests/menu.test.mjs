// The menu page: ten cards, each opens its game on the same page, best scores show on the cards.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { serve, launch, openPage, GAMES } from './helpers.mjs';

let site, browser;
before(async () => { site = await serve(); browser = await launch(); });
after(async () => { await browser?.close(); site?.server.close(); });

// The menu may ask Google Fonts for its display font. Everything else must stay local.
const FONTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

test('the menu lists every game folder, and only game folders', async () => {
  const { page, context, problems } = await openPage(browser, site.url, '/index.html', { allowHosts: FONTS });
  const cards = await page.$$eval('.card', els => els.map(e => ({ id: e.dataset.game, href: e.getAttribute('href'), title: e.querySelector('h2').textContent, pitch: e.querySelector('p').textContent })));
  assert.deepEqual(cards.map(c => c.id).sort(), GAMES);
  for (const c of cards) { assert.equal(c.href, '#' + c.id); assert.ok(c.title && c.pitch.length > 20, c.id + ' has a title and a pitch'); }
  assert.deepEqual(problems, []);
  await context.close();
});

test('each card opens its game in the player, and "All games" comes back', async () => {
  const { page, context, problems } = await openPage(browser, site.url, '/index.html', { allowHosts: FONTS });
  for (const id of GAMES) {
    await page.click('.card[data-game="' + id + '"]');
    await page.waitForFunction(() => document.getElementById('player').classList.contains('on'));
    const frame = page.frameLocator('#frame');
    await frame.locator('#k-go, #go').first().waitFor({ state: 'visible' });
    assert.equal(await frame.locator('canvas').count(), 1, id + ' draws a canvas inside the player');
    assert.equal(await frame.locator('#k-back').count(), 0, id + ' hides its own "All games" link inside the player');
    assert.equal(await page.textContent('#now'), await page.textContent('.card[data-game="' + id + '"] h2'));
    await page.click('#close');
    await page.waitForFunction(() => !document.getElementById('player').classList.contains('on'));
  }
  assert.deepEqual(problems, []);
  await context.close();
});

test('a game link can be bookmarked, and best scores appear on the cards', async () => {
  const { page, context, problems } = await openPage(browser, site.url, '/index.html#kickball', { allowHosts: FONTS });
  await page.waitForFunction(() => document.getElementById('player').classList.contains('on'));
  assert.match(await page.getAttribute('#frame', 'src'), /games\/kickball\/index\.html$/);
  await page.evaluate(() => { localStorage.setItem('msa.kickball', '612'); localStorage.setItem('msa.the-mile', '58.4'); localStorage.setItem('msa.lunch-stack', '14'); });
  await page.click('#close');
  assert.equal(await page.textContent('.card[data-game="kickball"] .best'), 'Best 612 ft');
  assert.equal(await page.textContent('.card[data-game="the-mile"] .best'), 'Best 58.4 s');
  assert.equal(await page.textContent('.card[data-game="lunch-stack"] .best'), 'Best 14');
  assert.equal(await page.textContent('.card[data-game="tardy"] .best'), '');
  assert.deepEqual(problems, []);
  await context.close();
});

test('the support link is on the menu', async () => {
  const { page, context } = await openPage(browser, site.url, '/index.html', { allowHosts: FONTS });
  assert.equal(await page.getAttribute('footer a.coffee', 'href'), 'https://buymeacoffee.com/jcinc');
  await context.close();
});
