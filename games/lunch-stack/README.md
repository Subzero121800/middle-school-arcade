# 🍕 Lunch Stack

**The lunch lady keeps serving rectangles. Stack them as high as the tray allows.**

Part of the [Middle School Arcade](../../README.md). Plays like: *Stacking*.

## How to play

Each food slab slides across above your tray. Tap to drop it onto the stack. Whatever hangs over the edge falls off, so the next item has less room to land on. Line one up exactly for a PERFECT and it keeps its full width.

## Controls

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Drop the item | Space | Tap anywhere |

Press **Enter** on any card to press its button.

## Good to know

- Items slide faster as the stack grows.
- PERFECT drops chain into a combo and cost you no width.
- Miss the stack completely, or run out of width, and lunch is on the floor.
- The menu today is rectangles: pizza, mystery meat, green jello, and so on.

## Score

Items stacked, and tower height in inches. Best score is kept.

**Length of a round:** One to three minutes, depending on how steady you are.

## Run it

Open the arcade's `index.html` and pick the **Lunch Stack** card, or open `games/lunch-stack/index.html` directly. No install, no network.

## Notes for developers

Built on the shared Kit (`shared/kit.js`). The whole game is the one `index.html` in this folder. Its state is exposed as `window.__g` for checks in the browser console, and the automated tests use the same hook.
