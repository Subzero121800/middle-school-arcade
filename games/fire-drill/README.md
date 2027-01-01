# 🚨 Fire Drill

**You are line leader. Collect twenty classmates without crossing your own line.**

Part of the [Middle School Arcade](../../README.md). Plays like: *Swipe to turn*.

## How to play

The class is everywhere except in line. Walk the gym and pick up each stray classmate, the one with a hand up. Each one joins the back of your line, and the line follows you in single file. Hit a wall or walk through your own line and the drill is over.

## Controls

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Turn | Arrow keys or WASD | Swipe in that direction |

Press **Enter** on any card to press its button.

## Good to know

- The line never stops walking, and it speeds up as it grows.
- You cannot reverse straight back into yourself.
- Two turns can be queued, for tight corners.
- Find all 20 and the whole class is accounted for.

## Score

Classmates found out of 20, and your time. Best count is kept.

**Length of a round:** One to two minutes.

## Run it

Open the arcade's `index.html` and pick the **Fire Drill** card, or open `games/fire-drill/index.html` directly. No install, no network.

## Notes for developers

Built on the shared Kit (`shared/kit.js`). The whole game is the one `index.html` in this folder. Its state is exposed as `window.__g` for checks in the browser console, and the automated tests use the same hook.
