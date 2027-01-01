# 🪩 School Dance

**Copy the cool kid's routine. It gets longer. Your dignity does not.**

Part of the [Middle School Arcade](../../README.md). Plays like: *Memory*.

## How to play

The cool kid does a routine. Watch it, then repeat the moves in the same order. Every round adds one more move and plays a little faster. Three wrong moves and you retire to the snack table.

## Controls

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| The Sprinkler | Left arrow or A | ◀ Sprinkler button |
| The Robot | Up arrow or W | ▲ Robot button |
| The Lawnmower | Right arrow or D | Lawnmower ▶ button |
| The Point | Down arrow or S | ▼ Point button |

Press **Enter** on any card to press its button.

## Good to know

- The status line says WATCH while the cool kid dances and YOUR TURN when it is yours.
- Each move has its own sound, which helps you remember.
- The crowd gets closer and jumps higher as your routine grows.

## Score

Your longest routine, in moves. Best is kept.

**Length of a round:** One to three minutes.

## Run it

Open the arcade's `index.html` and pick the **School Dance** card, or open `games/school-dance/index.html` directly. No install, no network.

## Notes for developers

Built on the shared Kit (`shared/kit.js`). The whole game is the one `index.html` in this folder. Its state is exposed as `window.__g` for checks in the browser console, and the automated tests use the same hook.
