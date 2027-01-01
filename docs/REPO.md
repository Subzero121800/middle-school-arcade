# Repository and releases

The repository is public at https://github.com/Subzero121800/middle-school-arcade under the MIT License.

## What is in the repository, and what is not

- **In:** the arcade itself (`index.html`, `shared/`, `games/`), the desktop wrapper, tests, docs and the app icon.
- **Not in:** `node_modules/` and `dist/`. Built apps and the web zip are attached to a GitHub Release, never committed.

## Making a release

1. Set `version` in `package.json`.
2. Run the tests: `npm test`.
3. Build:

   ```bash
   npm run build:web     # dist/middle-school-arcade-<version>-web.zip
   npm run dist:mac      # dist/Middle-School-Arcade-<version>-mac-arm64.dmg and -mac-x64.dmg
   npm run dist:win      # dist/Middle-School-Arcade-<version>-windows-setup.exe and -windows-portable.exe
   ```

4. Tag and publish:

   ```bash
   git tag v<version> && git push origin v<version>
   gh release create v<version> dist/*.dmg dist/*.exe dist/*-web.zip --title "Middle School Arcade <version>" --notes-file notes.md
   ```

5. Update the file names in the README's download table if the version changed.

## The web release

The zip holds one folder that plays by opening `index.html`:

```
middle-school-arcade/
├── index.html
├── HOW-TO-PLAY.txt
├── LICENSE
├── THIRD-PARTY-NOTICES.md
├── shared/           kit.js, kit.css, three.min.js
└── games/
    ├── tardy/index.html
    ├── sub-day/index.html
    └── ...           one folder per game
```

To host the arcade on a website, upload that folder as it is. There is no build step and no server code.

## Support link

The Buy Me a Coffee link (https://buymeacoffee.com/jcinc) is in four places: the README, the footer of the menu page, `package.json` (`funding`), and `.github/FUNDING.yml`, which puts a Sponsor button at the top of the repository page.
