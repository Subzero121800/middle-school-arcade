# 📸 Picture Day

**Fix your hair, your collar and the fly on your nose before the flash.**

Part of the [Middle School Arcade](../../README.md). Plays like: *Tap to fix*.

## How to play

The photographer takes six photos. Before each flash, things go wrong with your face: hair sticking up, eyes closed, tongue out, spinach, a flipped collar, bunny ears, a fly, a photobomber. Tap each problem to fix it. Anything still wrong when the flash goes off is captured forever.

## Controls

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Fix a problem | Click it | Tap it |

Press **Enter** on any card to press its button.

## Good to know

- Each photo gives you less time than the one before.
- Problems appear faster in later photos.
- The yearbook always prints your worst photo, and the result card shows it.

## Score

Clean photos out of six, plus the photo they printed. Best count is kept.

**Length of a round:** About one minute.

## Run it

Open the arcade's `index.html` and pick the **Picture Day** card, or open `games/picture-day/index.html` directly. No install, no network.

## Notes for developers

Built on the shared Kit (`shared/kit.js`). The whole game is the one `index.html` in this folder. Its state is exposed as `window.__g` for checks in the browser console, and the automated tests use the same hook.
