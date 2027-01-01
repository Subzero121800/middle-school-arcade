// Checks on the files themselves: nothing a browser is needed for.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, GAMES } from './helpers.mjs';

const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('every game is one page that loads only the shared files', () => {
  for (const id of GAMES) {
    const html = read('games/' + id + '/index.html');
    const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1]).filter(r => !r.startsWith('data:') && !r.startsWith('#'));
    for (const r of refs) {
      assert.ok(!/^[a-z]+:\/\//i.test(r), id + ' loads nothing from the network (' + r + ')');
      assert.ok(fs.existsSync(path.join(ROOT, 'games', id, r)), id + ': ' + r + ' exists');
    }
    assert.ok(!/\bfetch\(|XMLHttpRequest|WebSocket|sendBeacon/.test(html), id + ' makes no network calls');
    assert.match(html, /<title>[^<]+<\/title>/);
  }
});

test('every game has its own README with controls', () => {
  for (const id of GAMES) {
    const md = read('games/' + id + '/README.md');
    for (const h of ['## How to play', '## Controls', '## Score']) assert.ok(md.includes(h), id + ' README has "' + h + '"');
    assert.ok(read('README.md').includes('games/' + id + '/README.md'), 'the main README links to ' + id);
  }
});

test('the project is MIT licensed and says so consistently', () => {
  assert.match(read('LICENSE'), /^MIT License/);
  assert.equal(JSON.parse(read('package.json')).license, 'MIT');
  assert.match(read('README.md'), /MIT/);
  assert.ok(!/All rights reserved/i.test(read('index.html') + read('README.md')), 'no leftover "All rights reserved"');
});

test('the Buy Me a Coffee link is in the README, the menu, the package and the sponsor file', () => {
  const link = 'https://buymeacoffee.com/jcinc';
  assert.ok(read('README.md').includes(link));
  assert.ok(read('index.html').includes(link));
  assert.equal(JSON.parse(read('package.json')).funding.url, link);
  assert.match(read('.github/FUNDING.yml'), /^buy_me_a_coffee: jcinc$/m);
});

test('the desktop app ships the same files the browser uses', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.main, 'main.js');
  for (const f of ['index.html', 'main.js', 'shared/**/*']) assert.ok(pkg.build.files.includes(f), 'the build includes ' + f);
  const main = read('main.js');
  assert.match(main, /nodeIntegration:\s*false/); assert.match(main, /contextIsolation:\s*true/);
});
