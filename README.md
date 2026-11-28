# Prototyping canvas

A quiet canvas for comparing live UI previews, built with shadcn/ui. Nothing on the canvas is a real person, and nothing sends a request.

Avatar: an image, an initials fallback, the component sizes, and a stacked group. Portraits are generated geometric marks, and initials are placeholders.

Button: the visual variants, the sizes (including the icon size), a label with an icon, and disabled and loading states. Labels are placeholders.

Pan by dragging empty space, scrolling, holding Space while dragging, or using the middle mouse button. Pinch, or hold Control or Command while scrolling, to zoom. Arrow keys pan when the canvas itself is focused. Each preview’s name copies when you activate it. The grip beside the name moves that preview; arrow keys move it while the grip is focused. Fit shows every preview. Reset returns the camera to its home position and leaves the previews where you put them. The theme control switches the whole page between light and dark.

The camera, theme, and preview positions are saved in this browser. Names and which previews exist stay in source.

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
