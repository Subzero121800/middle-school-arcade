# Tests

```bash
npm install
npm test
```

The run takes about two minutes and needs Google Chrome installed. To use another browser:

```bash
ARCADE_BROWSER=msedge npm test                      # a Playwright channel name
ARCADE_BROWSER_PATH=/path/to/chromium npm test      # or any Chromium-based browser binary
```

## What is tested

| File | What it does |
| --- | --- |
| `games.test.mjs` | Opens each of the ten games in a headless browser, checks the 3D scene is drawn, starts a round, plays it with a bot, and checks the result card and the saved best score. |
| `menu.test.mjs` | The menu lists every game folder, each card opens its game on the same page, "All games" returns, a game link can be bookmarked, best scores show on the cards, and the support link is there. |
| `repo.test.mjs` | File checks: games load only the shared files and make no network calls, each game has a README, the license and support link are consistent, and the desktop app ships the same files. |

Every browser test fails on an uncaught script error, a console error, a missing file, or a request to anywhere but the local test server. The only exception is the menu's display font from Google Fonts, which gets an empty answer during tests, so the page falls back to a system font and the tests never touch the network.

## How the bot plays

The bot runs inside the page on every animation frame and presses the same keys or taps the same spots a player would. It reads each game's state through the hook the game already exposes for debugging: `window.__g` in the Kit games, `__tardy` in Tardy and `__sub` in Sub Day.

| Game | What the bot does |
| --- | --- |
| Locker Combo | Presses Space while the needle is in the green until two lockers open, then misses once on purpose and checks the two second penalty. |
| Lunch Stack | Drops five items on target, then drops one with no overlap. |
| Recess Kickball | Kicks two pitches on time and checks the distance. |
| Hot Cross Buns | Hits eight notes on the line with A, S and D, then squeaks once on purpose. |
| Fire Drill | Steers to three classmates with the arrow keys, then lets the line run into a wall. |
| Picture Day | Clicks the first problem where it is drawn on screen, then moves the photo timer forward through all six photos. |
| The Mile | Alternates Left and Right for forty metres, then trips once on purpose. |
| School Dance | Repeats two routines correctly, then gets three wrong. |
| Tardy | Walks the hallway with W, checks the bell counts down, then loads all five periods. |
| Sub Day | Holds Space until the class energy rises, lets go until it falls, then loads all four substitutes. |

Rounds that run a minute or more are not played to the end in real time. After the bot has played part of the round, the test moves the game's own clock or counter to the end (for example, the 45 second bell in Locker Combo) and checks the result card. Tardy and Sub Day are checked for movement, timers and every level loading. They are not played through to the report card.
