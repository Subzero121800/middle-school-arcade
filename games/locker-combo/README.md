# 🔒 Locker Combo

**Forty-five seconds, one dial, and a locker that never opens first try.**

Part of the [Middle School Arcade](../../README.md). Plays like: *Timing*.

## How to play

A needle sweeps around the dial. Tap while it is inside the green wedge. Three hits in a row opens the locker, and you find out what has been living in there. Then the next locker, with a faster needle and a thinner wedge.

## Controls

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Try the lock | Space | Tap anywhere |

Press **Enter** on any card to press its button.

## Good to know

- The needle reverses after every hit.
- A miss jams the lock for a moment and costs two seconds.
- Each locker opened makes the needle faster and the green smaller.
- The bell rings after 45 seconds.

## Score

Lockers opened before the bell. Best score is kept.

**Length of a round:** 45 seconds.

## Run it

Open the arcade's `index.html` and pick the **Locker Combo** card, or open `games/locker-combo/index.html` directly. No install, no network.

## Notes for developers

Built on the shared Kit (`shared/kit.js`). The whole game is the one `index.html` in this folder. Its state is exposed as `window.__g` for checks in the browser console, and the automated tests use the same hook.
