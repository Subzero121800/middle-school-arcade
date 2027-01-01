# 🎵 Hot Cross Buns

**Sixth grade band knows one song. Play it three times without a squeak.**

Part of the [Middle School Arcade](../../README.md). Plays like: *Rhythm*.

## How to play

Three notes come down three lanes. Play each one as it reaches the white line. You play the whole song three times, at 84, 108 and 132 beats a minute. A tap with no note under it is a squeak, and everyone hears a squeak.

## Controls

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Left lane (G) | A, J or Left arrow | Tap the left third |
| Middle lane (A) | S, K, Up or Down arrow | Tap the middle third |
| Right lane (B) | D, L or Right arrow | Tap the right third |

Press **Enter** on any card to press its button.

## Good to know

- Hits close to the line count as Perfect.
- Every squeak takes one point off your grade.
- The band teacher conducts while you play and winces when you miss.

## Score

A percentage grade and your chair in the band. Best grade is kept.

**Length of a round:** About one and a half minutes.

## Run it

Open the arcade's `index.html` and pick the **Hot Cross Buns** card, or open `games/hot-cross-buns/index.html` directly. No install, no network.

## Notes for developers

Built on the shared Kit (`shared/kit.js`). The whole game is the one `index.html` in this folder. Its state is exposed as `window.__g` for checks in the browser console, and the automated tests use the same hook.
