# Adding a game

Every game is one folder under `games/` with one `index.html` inside. Eight of the ten games are built on the Kit (`shared/kit.js`). Tardy and Sub Day came first and carry their own code, so leave those two as they are.

## 1. Start from this template

Create `games/my-game/index.html`:

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no">
<title>My Game</title>
<link rel="stylesheet" href="../../shared/kit.css">
</head>
<body>
<script src="../../shared/three.min.js"></script>
<script src="../../shared/kit.js"></script>
<script>
(() => {
'use strict';
const K = Kit.init({ bg: 0x93c5fd, accent: '#2563eb', camP: [0, 8, 14], camL: [0, 6, 11], look: [0, 1, 0] });
K.floor(30, 30, '#e7e5e4', '#d6d3d1');
const kid = K.person(0x3b82f6, 1); K.scene.add(kid);

const G = { score: 0, time: 20 };
function start() { G.score = 0; G.time = 20; K.set({ hint: 'Tap as fast as you can.' }); K.play(); }
K.onDown = () => { G.score++; K.sfx.tick(); };
function update(dt, t) {
  G.time -= dt; kid.position.y = Math.abs(Math.sin(t * 8)) * 0.3;
  K.set({ main: 'Taps: ' + G.score, right: Math.ceil(G.time) + 's' });
  if (G.time <= 0) K.over({ title: 'Time.', score: G.score, rows: [['Taps', G.score]] });
}
K.menu({ id: 'my-game', title: 'My Game', pitch: 'One line that sells it.', text: 'How to play, in two sentences.', how: [['Tap', 'anywhere']], start });
K.loop(update);
})();
</script>
</body>
</html>
```

## 2. Add a card to the menu

In the root `index.html`, copy one `<a class="card">` block inside `#grid` and change four things: the `href` (`#my-game`), `data-game` (`my-game`, which must match the folder name), the title and the pitch. The menu finds the game by folder name, so nothing else needs registering.

## 3. Kit reference

**Setup**

| Call | What it does |
| --- | --- |
| `Kit.init({ bg, accent, camP, camL, look, fovP, fovL, light, snapshot })` | Creates the renderer, scene, camera, lights, HUD and input. `camP` and `camL` are camera positions for portrait and landscape. `snapshot: true` lets you capture the canvas as an image. |
| `Kit.loop(update, animate)` | `update(dt, t)` runs only while playing. `animate(dt, t)` is optional and runs every frame. |
| `Kit.menu({ id, title, pitch, text, how, start })` | Shows the title card. `start` runs when the player taps Start or Play again. |
| `Kit.play()` | Hides the card and starts play. Call it at the end of `start`. |
| `Kit.over({ title, text, rows, score, lower, fmt, img })` | Shows the result card and saves the best score. Use `lower: true` when a smaller score is better. |

**Building the scene**

| Call | What it does |
| --- | --- |
| `Kit.box(w, h, d, color, x, y, z, parent)` | Adds a box. |
| `Kit.person(shirt, scale, { hair, skin, pants })` | A blocky kid facing +z. `userData.arms`, `.legs` and `.head` are there to animate. |
| `Kit.run(person, phase, amount)` | Swings arms and legs for a running look. |
| `Kit.floor(w, d, color1, color2)` | A checkered floor. |
| `Kit.emoji(char, size)` / `Kit.label(text, bg, fg, size)` | Sprites that always face the camera. |
| `Kit.scene`, `Kit.cam`, `Kit.hemi`, `Kit.camOff`, `Kit.look` | The three.js objects. Move `Kit.camOff` to make the camera follow something. |

**HUD, feedback and sound**

| Call | What it does |
| --- | --- |
| `Kit.set({ main, right, sub, status, statusColor, hint, bar, barLabel })` | Updates HUD text. `bar` is 0 to 1, or `null` to hide it. |
| `Kit.toast(text, ms)` / `Kit.shake(amount)` / `Kit.flash()` | A line of text, a camera shake, a white flash. |
| `Kit.buttons([{ label, bg, keys }], fn)` | Adds big on-screen buttons. `fn(index)` runs on press. |
| `Kit.sfx.good()`, `.great()`, `.bad()`, `.tick()`, `.pop()`, `.whistle()`, `.bell()` | Built-in sounds. |
| `Kit.beep(freq, seconds, type, volume, slide)` | Any other sound. All audio is generated, so there are no sound files. |

**Input.** Set any of these and the Kit calls them during play:

| Hook | When it runs |
| --- | --- |
| `Kit.onDown(x, y)` | A tap or click. `x` and `y` run 0 to 1 from the top left. |
| `Kit.onUp()` | The finger or button lifts. `Kit.down` is true in between. |
| `Kit.onSwipe(dir)` | A swipe, or an arrow or WASD key. `dir` is `'L'`, `'R'`, `'U'` or `'D'`. |
| `Kit.onKey(code)` | Any key, such as `'Space'`. |

**Helpers:** `Kit.rnd(a, b)`, `Kit.pick(array)`, `Kit.clamp(v, a, b)`, `Kit.smooth(a, b, x)`, `Kit.screenXY(vector3)`, `Kit.best(key, score, lower)`.

## 4. House rules that keep the set consistent

- **One new way to play per game.** If it plays like one already in the arcade, change the mechanic, not the costume.
- **Playable with one thumb and with a keyboard.** Wire both.
- **A round ends in under five minutes** and always ends on a result card with a joke.
- **The jokes are about the situation, not about a kid.** Nobody is the punchline for who they are.
- **No network calls and no files beyond the one HTML page.** That keeps every game working offline and in the desktop app.

## 5. Ideas not built yet

Note passing (stealth across a grid of desks), dodgeball (move and throw), group project (herd three teammates to the poster), science fair volcano (pour to the line), the bus (find a seat before it pulls out), spelling bee, food fight, and a vending machine that takes your dollar.

## 6. Testing

Each Kit game exposes its state as `window.__g` for quick checks in the browser console. To jump around in Tardy use `__tardy.startLevel(2)`, and in Sub Day use `__sub.startRound(3)`.

## If any of this goes into a game jam

These points come from a published rules guide for one jam, so check them against the official rules:

- Entries usually must be started after the jam opens. Work made before then cannot be entered.
- Many jams accept one game per entrant, so a collection may need to be entered as a single game.
- Every tool used to make an entry must be disclosed on the entry form.
