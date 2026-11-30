# Agent notes

Before using ui-sdk, follow the ui-sdk skill if it is installed, and read `node_modules/@ui-sdk/react/docs/llms.txt`. To build a new component, also search `node_modules/@ui-sdk/react/docs/core.md` by heading, and read `rendering.md` next to it.

## Skills

- `create-canvas` in `.cursor/skills/create-canvas/SKILL.md` — follow it whenever you add or change the prototyping canvas.
- `ui-sdk` in `.agents/skills/ui-sdk/SKILL.md` — follow it whenever you use `@ui-sdk/react` or `@ui-sdk/core`.
- `make-interfaces-feel-better` in `.agents/skills/make-interfaces-feel-better/SKILL.md` — follow it for any UI work, including components, canvas chrome, styling, motion, and visual polish. Use its `full` review when no mode is given.

## Commits

Use Conventional Commits for commit messages and pull request titles. The title check allows `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, and `revert`. A scope is optional.

`feat` bumps the minor version, `fix` bumps the patch version, and `feat!:` or a `BREAKING CHANGE:` footer bumps the major version. Other types do not open a release on their own. release-please starts from `0.0.0` and writes `CHANGELOG.md`, `package.json`, and the GitHub Release. Squash merges should use the pull request title as the commit message.

## Canvas

The canvas is the app's only page. Add, rename, or remove previews in `src/canvas/registry.ts`. Each entry needs a stable `id`, a unique readable `name`, a `Preview` component, an initial `x` and `y`, and the preview's `width` and `height`. Do not change the camera, gesture, or storage code to add an item.

Saved layout lives in `localStorage`. Locally the key is `prototyping-canvas:layout`. A deployed build suffixes that key with Vite's base, for example `prototyping-canvas:layout:/agent-canvas/` or `prototyping-canvas:layout:/agent-canvas/pr-preview/pr-12/`, so the GitHub Pages site and each pull request preview do not share a layout. The document stores the camera, the light or dark theme, and positions keyed by id. Names and membership stay in source. Workflows pass that base as `VITE_BASE`.
