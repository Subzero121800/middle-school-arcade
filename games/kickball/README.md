# 🔴 Recess Kickball

**Ten pitches, one fence, and a roof that eats kickballs.**

Part of the [Middle School Arcade](../../README.md). Plays like: *One tap*.

## How to play

The pitcher rolls ten balls at you. Tap as the ball reaches the plate. Dead-on timing sends it over the fence, or onto the school roof. A little early or late and it dribbles. Very early or late and it goes foul, or you miss it entirely.

## Controls

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Kick | Space | Tap anywhere |

Press **Enter** on any card to press its button.

## Good to know

- Five pitch types: slow roller, fastball, bouncies, curveball and medium.
- Distance comes from timing only. Earlier or later also changes the direction.
- A foul ball counts for nothing.
- The pitch name shows while the pitcher winds up.

## Score

Total feet over ten pitches, and your longest kick. Best total is kept.

**Length of a round:** About one minute.

## Run it

Open the arcade's `index.html` and pick the **Recess Kickball** card, or open `games/kickball/index.html` directly. No install, no network.

## Notes for developers

Built on the shared Kit (`shared/kit.js`). The whole game is the one `index.html` in this folder. Its state is exposed as `window.__g` for checks in the browser console, and the automated tests use the same hook.
