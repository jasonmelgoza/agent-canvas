# Agent notes

Before using ui-sdk, follow the ui-sdk skill if it is installed, and read `node_modules/@ui-sdk/react/docs/llms.txt`. To build a new component, also search `node_modules/@ui-sdk/react/docs/core.md` by heading, and read `rendering.md` next to it.

## Skills

- `create-canvas` in `.cursor/skills/create-canvas/SKILL.md` — follow it whenever you add or change the prototyping canvas.
- `ui-sdk` in `.agents/skills/ui-sdk/SKILL.md` — follow it whenever you use `@ui-sdk/react` or `@ui-sdk/core`.
- `make-interfaces-feel-better` in `.agents/skills/make-interfaces-feel-better/SKILL.md` — follow it for any UI work, including components, canvas chrome, styling, motion, and visual polish. Use its `full` review when no mode is given.

## Canvas

The canvas is the app's only page. Add, rename, or remove previews in `src/canvas/registry.ts`. Each entry needs a stable `id`, a unique readable `name`, a `Preview` component, an initial `x` and `y`, and the preview's `width` and `height`. Do not change the camera, gesture, or storage code to add an item.

Saved layout lives in `localStorage` under `prototyping-canvas:layout`. It stores the camera, the light or dark theme, and positions keyed by id. Names and membership stay in source.
