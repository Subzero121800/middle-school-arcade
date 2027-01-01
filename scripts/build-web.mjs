// Builds the web release: one folder that plays by opening index.html, and a zip of it.
//   dist/web/middle-school-arcade/            index.html, shared/, games/<name>/index.html, LICENSE ...
//   dist/middle-school-arcade-<version>-web.zip
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { version } = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const name = 'middle-school-arcade', out = path.join(root, 'dist', 'web'), dir = path.join(out, name);
const zip = path.join(root, 'dist', name + '-' + version + '-web.zip');

fs.rmSync(out, { recursive: true, force: true }); fs.rmSync(zip, { force: true });
fs.mkdirSync(dir, { recursive: true });
for (const f of ['index.html', 'LICENSE', 'THIRD-PARTY-NOTICES.md']) fs.copyFileSync(path.join(root, f), path.join(dir, f));
fs.cpSync(path.join(root, 'shared'), path.join(dir, 'shared'), { recursive: true });
for (const g of fs.readdirSync(path.join(root, 'games'))) {
  const page = path.join(root, 'games', g, 'index.html');
  if (!fs.existsSync(page)) continue;
  fs.mkdirSync(path.join(dir, 'games', g), { recursive: true });
  fs.copyFileSync(page, path.join(dir, 'games', g, 'index.html'));
}
fs.writeFileSync(path.join(dir, 'HOW-TO-PLAY.txt'),
  'Middle School Arcade ' + version + '\n\nDouble-click index.html. The menu opens in your browser.\nPick a card and the game plays on the same page. Nothing to install, and it works offline.\n\n' +
  'To put it on a website, upload this whole folder as it is.\n\nSource and updates: https://github.com/Subzero121800/middle-school-arcade\nSupport the arcade: https://buymeacoffee.com/jcinc\n');

if (process.platform === 'win32') execFileSync('powershell', ['-NoProfile', '-Command', `Compress-Archive -Path '${dir}' -DestinationPath '${zip}'`], { stdio: 'inherit' });
else execFileSync('zip', ['-r', '-q', '-X', zip, name], { cwd: out, stdio: 'inherit' });
console.log('web folder: ' + path.relative(root, dir));
console.log('web zip:    ' + path.relative(root, zip) + ' (' + Math.round(fs.statSync(zip).size / 1024) + ' KB)');
