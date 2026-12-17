# Well Evidence Workspace

[Open the presentation](https://nbnm.github.io/well-evidence-slides/) · [Kingsnake field review](https://nbnm.github.io/well-evidence-slides/#inventory) · [Architecture](https://nbnm.github.io/well-evidence-slides/#architecture)

This interactive T1A presentation follows a reservoir engineer looking for performance tests across four wells. The chat is a replay. The draft stays in the browser and cannot send email. Report names and page references are shown for context.

## Present

Use the arrow keys or swipe to navigate. Press **M** for Contents, **F** for full screen and **Esc** to close a detail view. The production example is available through Contents.

To present offline, download [index.html](https://github.com/nbnm/well-evidence-slides/blob/gh-pages/index.html) using **Download raw file** in GitHub and open it in a browser. The images, styles and scripts are embedded.

## Build

Use Node.js 22.13 or newer and npm.

```sh
npm ci
npm run build
npm run preview
```

The React and TypeScript source lives on `main`. The build creates `dist/index.html`. GitHub Pages serves the standalone file from the root of `gh-pages`. After testing a change, copy the rebuilt file into a checkout of that branch, commit it and push. Keep the empty `.nojekyll` file.

See [asset credits](ATTRIBUTION.txt). Library license notices are embedded in the built HTML.
