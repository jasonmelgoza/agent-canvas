# Prototyping canvas

A quiet canvas for comparing live UI previews, built with shadcn/ui. Nothing on the canvas is a real person, and nothing sends a request.

Avatar: an image, an initials fallback, the component sizes, and a stacked group. Portraits are generated geometric marks, and initials are placeholders.

Button: the visual variants, the sizes (including the icon size), a label with an icon, and disabled and loading states. Labels are placeholders.

Pan by dragging empty space, scrolling, holding Space while dragging, or using the middle mouse button. Pinch, or hold Control or Command while scrolling, to zoom. Arrow keys pan when the canvas itself is focused. Each preview’s name copies when you activate it. The grip beside the name moves that preview; arrow keys move it while the grip is focused. Fit shows every preview. Reset returns the camera to its home position and leaves the previews where you put them. The theme control switches the whole page between light and dark.

The camera, theme, and preview positions are saved in this browser. Names and which previews exist stay in source. Locally the storage key is `prototyping-canvas:layout`. On GitHub Pages the key also includes the site path, so the production site and each pull request preview keep their own layout.

## Run

```bash
npm install
npm run dev
```

The dev server listens on [http://127.0.0.1:43123](http://127.0.0.1:43123).

```bash
npm run lint
npm run build
npm test
```

## Add a canvas item

Edit `src/canvas/registry.ts` and append an entry. You do not need to change the camera, gestures, or saved-layout code.

- `id`: stable string. Positions are saved under this id.
- `name`: unique label shown above the preview, such as `Avatar · sizes`. Activating it copies that exact text.
- `Preview`: a component that renders through the public component API, with synthetic data only.
- `x`, `y`: initial position in canvas pixels.
- `width`, `height`: the preview box, not including its name.

Put the preview component next to the others in `src/canvas/previews.tsx`, or import one you already have. Keep production components free of canvas imports.

## Agent skills

- `.cursor/skills/create-canvas/SKILL.md` describes how to change this canvas.
- `.agents/skills/ui-sdk/SKILL.md` describes `@ui-sdk/react` and `@ui-sdk/core`. Pan and zoom use `createViewport`. Moving a preview uses `createMove`.

## Automation

GitHub Actions:

- **CI** (`.github/workflows/ci.yml`) runs on every pull request and every push to `main`. It installs, then runs `npm run lint`, `npm test`, and `npm run build`.
- **Pages** (`.github/workflows/pages.yml`) runs on every push to `main`. It checks the project, builds with `VITE_BASE=/<repository>/`, and publishes `dist/` to the root of `gh-pages`. Directories under `pr-preview/` stay put.
- **Preview** (`.github/workflows/preview.yml`) publishes each pull request to `gh-pages` at `pr-preview/pr-<number>/`, using `VITE_BASE=/<repository>/pr-preview/pr-<number>/`. It updates a sticky comment with the preview URL, and deletes that directory when the pull request closes.
- **PR title** (`.github/workflows/pr-title.yml`) requires a Conventional Commit title.
- **Release Please** (`.github/workflows/release-please.yml`) opens a release pull request that updates `CHANGELOG.md` and the `package.json` version. Merging it creates the GitHub Release and tag.

For this repository the production URL is `https://jasonmelgoza.github.io/agent-canvas/` and a preview is `https://jasonmelgoza.github.io/agent-canvas/pr-preview/pr-<number>/`. `VITE_BASE` is what Vite uses as `base`, so scripts and styles resolve in both places. Leave it unset locally; the dev server stays at `/`.

Pages is served from the `gh-pages` branch, folder `/ (root)`. Pull request previews from forks are not published.

## Commits

Pull request titles and the commits that land on `main` use [Conventional Commits](https://www.conventionalcommits.org/):

```text
<type>: <short description>
```

A scope is optional, as in `feat(canvas): add a note preview`. `feat` opens a minor release, `fix` opens a patch release, and `feat!:` or a `BREAKING CHANGE:` footer opens a major release. `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, and `revert` are allowed and do not open a release by themselves. The version starts at `0.0.0`.

Squash merges should use the pull request title as the commit message. release-please reads that message. Release tags look like `v0.1.0`.
