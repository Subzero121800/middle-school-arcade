# 👟 The Mile

**Left, right, left, right. Pace yourself or cramp in front of the whole grade.**

Part of the [Middle School Arcade](../../README.md). Plays like: *Alternate taps*.

## How to play

P.E. is running the mile and nobody was warned. Alternate left and right to run. The same foot twice is a trip. Sprinting fills the side stitch bar, and a full bar is a cramp that slows you to a walk, so save the sprint for the end.

## Controls

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Left foot | Left arrow or A | Tap the left half |
| Right foot | Right arrow or D | Tap the right half |

Press **Enter** on any card to press its button.

## Good to know

- Three rivals: the track kid, the average kid and the hoodie kid, who is walking.
- The stitch bar only drains when you ease off.
- Coach shouts advice every 100 metres. It does not help.

## Score

Your place out of four and your time. Best (lowest) time is kept.

**Length of a round:** About one minute.

## Run it

Open the arcade's `index.html` and pick the **The Mile** card, or open `games/the-mile/index.html` directly. No install, no network.

## Notes for developers

Built on the shared Kit (`shared/kit.js`). The whole game is the one `index.html` in this folder. Its state is exposed as `window.__g` for checks in the browser console, and the automated tests use the same hook.
