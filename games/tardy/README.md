# 🎒 Tardy

**Get a sixth grader and a couch-sized backpack to class before the bell.**

Part of the [Middle School Arcade](../../README.md). Plays like: *Run and steer*.

## How to play

You have one school day and five periods: homeroom, science, lunch, P.E. and the final bell. Each one starts somewhere in the building with a bell timer running. Follow the arrow to the room. Walking is safe and slow. Running is fast, and it is how you end up on the floor in front of everyone.

## Controls

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Steer and walk | WASD or arrow keys | Drag on the screen |
| Run | Hold Shift or Space | Hold the RUN button |

## Good to know

- Your backpack weighs more than you do, and the halls are full of other kids. Bounce off an eighth grader and you will hear about it.
- A hall monitor patrols the main hall. If she sees you running, you get the speech. Walk through her view.
- Wet floors and running are how wipeouts happen.
- At lunch you carry a tray to a seat. One bump and it is all over. Literally, all over.
- P.E. is dodgeball against the eighth graders. There is no bell. Survive 40 seconds and stay in the gym.
- The EMBARRASSMENT bar fills when things go wrong and only partly drains between classes. At 100% the period is over.
- The last bell is the bus. It leaves in 52 seconds and has never once waited for anyone.

## Score

A report card for the day: attendance, hallway conduct, staying upright, lunch, P.E. and dignity, each with a letter grade.

**Length of a round:** About five minutes for the full day.

## Run it

Open the arcade's `index.html` and pick the **Tardy** card, or open `games/tardy/index.html` directly. No install, no network.

## Notes for developers

Tardy was the first game in the arcade and carries its own engine instead of the shared Kit. In the browser console, `__tardy.startLevel(2)` jumps to a period (0 to 4).
