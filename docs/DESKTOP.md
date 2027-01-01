# Desktop builds for macOS and Windows

The desktop app is the same menu page (`index.html`), opened in its own window by a small wrapper (`main.js`, built on Electron). The game code does not change between browser and desktop.

## What you need

- Node.js 20 or newer (https://nodejs.org)
- A Mac to build the macOS app, and a Windows PC to build the Windows app. Build each one on its own system.

## Run it in a window

```bash
npm install
npm start
```

## Build the macOS app

On a Mac:

```bash
npm install
npm run dist:mac
```

Output in `dist/`: `Middle-School-Arcade-<version>-mac-arm64.dmg` for Apple Silicon and `Middle-School-Arcade-<version>-mac-x64.dmg` for Intel, plus a `.zip` of each app.

## Build the Windows app

```bash
npm install
npm run dist:win
```

Output in `dist/`: an installer (`Middle-School-Arcade-<version>-windows-setup.exe`) and a portable `.exe` that runs without installing. Build on Windows when you can. The release builds so far were cross-built on a Mac, which works for unsigned builds.

## App icon

The icon is `build/icon.png` (1024 x 1024). electron-builder turns it into the macOS and Windows icon formats. It is drawn by `build/icon-source.html`: open that page in a browser at 1024 x 1024 and save a screenshot with a transparent background to replace it.

## Unsigned builds and security warnings

The released builds are not signed with a publisher certificate, so both systems warn on first launch.

- **macOS:** the first launch is blocked. Open the app once, then go to System Settings, Privacy and Security, and choose Open Anyway. On older macOS versions, right-click the app, choose Open, then Open again.
- **Windows:** SmartScreen shows "Windows protected your PC." Choose More info, then Run anyway.

## Signing for a public release

**macOS.** Gatekeeper accepts only apps signed with a **Developer ID Application** certificate and then notarized by Apple. That certificate comes with the paid Apple Developer Program. An **Apple Development** certificate (the free kind Xcode creates) signs apps for your own devices only: other Macs still block the app, and it cannot be notarized. Once the Developer ID certificate is in your keychain, set `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD` and `APPLE_TEAM_ID` and run `npm run dist:mac`. electron-builder signs and notarizes in the same run.

If `security find-identity -v -p codesigning` lists a certificate as not trusted, the Apple intermediate certificate is missing from the keychain. Install "Worldwide Developer Relations - G3" from https://www.apple.com/certificateauthority/ and check again.

**Windows.** Sign with a code signing certificate (an OV or EV certificate from a certificate authority) or with Azure Trusted Signing. Set `CSC_LINK` and `CSC_KEY_PASSWORD` for a certificate file and run `npm run dist:win`. A new certificate still shows the SmartScreen warning until enough people have run the app, except with EV certificates.

## Version numbers

Change `version` in `package.json`. The installers take their names from it.

## A lighter option later

Electron adds about 100 MB per app. Tauri (https://tauri.app) wraps the same files in a few MB, at the cost of a Rust toolchain. Worth a look once the game is stable.
