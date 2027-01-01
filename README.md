<div align="center">

# 🎒 Middle School Arcade

### Ten small games about the longest three years of your life.

*Name: you. Grade: 6. Period: all of them.*

![Status](https://img.shields.io/badge/status-prototype-e11d48)
![License](https://img.shields.io/badge/license-MIT-16a34a)
![Tests](https://img.shields.io/badge/tests-every%20game%20played%20by%20a%20bot-0891b2)
![Games](https://img.shields.io/badge/games-10-1d4ed8)
![Plays in](https://img.shields.io/badge/plays%20in-any%20modern%20browser-14213d)
![Desktop](https://img.shields.io/badge/desktop-macOS%20%7C%20Windows-fbbf24)
![Engine](https://img.shields.io/badge/3D-three.js%20r149-3b82f6)

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-jcinc-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/jcinc)

<img src="docs/cover.png" alt="The Middle School Arcade menu: ten game cards on ruled notebook paper" width="760">

</div>

---

## The games

Every game is 3D, runs in a browser, and takes one to five minutes. Each one has a different way to play. Click a name for that game's rules and controls.

| | Game | What you do | How it plays |
| --- | --- | --- | --- |
| 🎒 | **[Tardy](games/tardy/README.md)** | Get a sixth grader and a couch-sized backpack to class before the bell. | Run and steer |
| 🍎 | **[Sub Day](games/sub-day/README.md)** | Wind the class up while the substitute writes. Everyone sits before she turns. | Hold and release |
| 🔒 | **[Locker Combo](games/locker-combo/README.md)** | Forty-five seconds, one dial, and a locker that never opens first try. | Timing |
| 🍕 | **[Lunch Stack](games/lunch-stack/README.md)** | The lunch lady keeps serving rectangles. Stack them as high as the tray allows. | Stacking |
| 🔴 | **[Recess Kickball](games/kickball/README.md)** | Ten pitches, one fence, and a roof that eats kickballs. | One tap |
| 🎵 | **[Hot Cross Buns](games/hot-cross-buns/README.md)** | Sixth grade band knows one song. Play it three times without a squeak. | Rhythm |
| 🚨 | **[Fire Drill](games/fire-drill/README.md)** | You are line leader. Collect twenty classmates without crossing your own line. | Swipe to turn |
| 📸 | **[Picture Day](games/picture-day/README.md)** | Fix your hair, your collar and the fly on your nose before the flash. | Tap to fix |
| 👟 | **[The Mile](games/the-mile/README.md)** | Left, right, left, right. Pace yourself or cramp in front of the whole grade. | Alternate taps |
| 🪩 | **[School Dance](games/school-dance/README.md)** | Copy the cool kid's routine. It gets longer. Your dignity does not. | Memory |

## Play it

**In a browser, nothing to install**

1. Get **`middle-school-arcade-0.1.0-web.zip`** from the [latest release](https://github.com/Subzero121800/middle-school-arcade/releases/latest) and unzip it. (Or download or clone this repository.)
2. Double-click **`index.html`**.

The menu opens in your default browser. Pick a card and the game plays on the same page. Everything runs offline, on touch screens and with a keyboard. Best scores are kept in that browser.

**As a desktop app**

| System | Download from the [latest release](https://github.com/Subzero121800/middle-school-arcade/releases/latest) |
| --- | --- |
| macOS, Apple Silicon | `Middle-School-Arcade-0.1.0-mac-arm64.dmg` |
| macOS, Intel | `Middle-School-Arcade-0.1.0-mac-x64.dmg` |
| Windows 10 and 11, installer | `Middle-School-Arcade-0.1.0-windows-setup.exe` |
| Windows 10 and 11, no install | `Middle-School-Arcade-0.1.0-windows-portable.exe` |

> **The desktop builds are not code signed yet.** Your system will warn you the first time.
> **macOS:** open the app once, then go to System Settings, Privacy and Security, and choose **Open Anyway**. On older versions, right-click the app and choose Open.
> **Windows:** on the "Windows protected your PC" screen choose **More info**, then **Run anyway**.
> If you would rather not, the browser version is the same arcade with no warning at all.

## Build it yourself

```bash
npm install
npm start            # run the arcade in a desktop window
npm test             # play every game with the test bot
npm run build:web    # dist/middle-school-arcade-<version>-web.zip
npm run dist:mac     # .dmg for Apple Silicon and Intel   (run on a Mac)
npm run dist:win     # installer and portable .exe
```

Full steps, icons and code signing: [docs/DESKTOP.md](docs/DESKTOP.md)

## Tests

`npm test` opens every game in a headless browser and plays it. A small bot uses the same keys and taps a player would: it opens lockers, stacks lunch, kicks, plays the song, leads the fire drill line, fixes a photo, runs, dances, walks the hallway in Tardy and winds up the class in Sub Day. Each round has to end on its result card with the best score saved. The run fails on any script error, and on any network request from a game.

The tests use the Chrome already on your computer, so there is no browser download. Details: [tests/README.md](tests/README.md)

## Project layout

```
middle-school-arcade/
├── index.html          the menu, and the player that games open in
├── shared/
│   ├── kit.js          the small engine every new game is built on
│   ├── kit.css         shared HUD, cards and buttons
│   └── three.min.js    3D library, bundled so everything runs offline
├── games/
│   ├── tardy/          one folder per game:
│   │   ├── index.html    the whole game
│   │   └── README.md     rules and controls
│   ├── sub-day/
│   └── ...
├── tests/              the bot that plays every game
├── scripts/            builds the web release
├── build/              app icon
├── main.js             desktop wrapper
├── package.json        scripts and desktop build settings
└── docs/
    ├── ADDING-GAMES.md the Kit reference and a starter template
    ├── DESKTOP.md      macOS and Windows builds, signing
    └── REPO.md         how releases are put together
```

## Add a game

A new game is one HTML file of about 100 lines, plus one card on the menu. The Kit handles the 3D setup, HUD, input, sound and high scores. See [docs/ADDING-GAMES.md](docs/ADDING-GAMES.md).

## Support the build

If one of these brought back a memory you had successfully buried, you can keep the next game coming:

<div align="center">

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-Support%20the%20arcade-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/jcinc)

**[buymeacoffee.com/jcinc](https://buymeacoffee.com/jcinc)**

</div>

---

<div align="center">

Created by **Joseph C. McGinty Jr.**

© 2026 ResilientMind AI LLC. Open source under the [MIT License](LICENSE). Third-party notices: [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

</div>
