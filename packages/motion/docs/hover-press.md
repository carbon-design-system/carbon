# Hover & Press

Hover & Press gives a component a hover glow that follows the pointer, a pressed
color that is held while the surface is down, and a soft circle that opens from
the point of release. It is shared by Button and Tile in React and Web
Components, and any component can adopt it.

| Part    | What the user sees                                                                                                                                                                                                                      |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hover   | A glow under the cursor, sized from the element: 1.8 times its longest side, easing to 1.6 times at 560px. It grows from 80% to 100% over `moderate-02` as the pointer arrives, fades in over `$duration` and out over `$duration-out`. |
| Press   | The pressed color, flat across the surface, for as long as the pointer, finger or Enter or Space key is down. The hover steps back at once.                                                                                             |
| Release | A soft circle opens from where the press ended and reveals the hover through the pressed color. It takes 200ms at 20px, 400ms at 560px and 700ms at 1200px.                                                                             |

The surface never scales or changes size, and colors come from the component's
tokens.

## How it is split

| Layer                       | Owns                                                        |
| --------------------------- | ----------------------------------------------------------- |
| `attachHoverPress` (JS)     | Pointer position, hover and press state. Nothing else.      |
| `motion.hover-press` (Sass) | Colors, timing, easing, reduced motion, forced colors.      |
| `useHoverPress` (React)     | Calls `attachHoverPress` on mount and cleans up on unmount. |
| `HoverPressController` (WC) | Calls `attachHoverPress` on the painted part and cleans up. |

The JavaScript does only what CSS cannot: it reads the pointer position. It
knows nothing about the component, its colors or its durations.

### What `attachHoverPress` does

```ts
const detach = attachHoverPress(element, { disabled, nested, press });
```

- Writes `--cds-motion-hover-x` / `-y` and `--cds-motion-press-x` / `-y` as
  percentages of the element, using `localPoint`. The press point is where the
  press started, then where it ended.
- Writes `--cds-motion-glow` (the glow radius, from the element's size) and
  `--cds-motion-soft` (the release circle's soft edge).
- Writes `data-carbon-hover` while hovered, and `data-carbon-press` while held.
- Registers `--cds-motion-hover-alpha`, `-hover-grow`, `-press`, `-rehover` and
  `-release-r` with `CSS.registerProperty`, so they animate and also work inside
  a shadow root.
- Runs the release with the Web Animations API: the circle opens, the hover
  returns over `fast-01`, and the pressed color is removed.
- A press may slip up to 4px off the surface and still count. A press dragged
  further away is held back, and resumes if the pointer returns with its button
  still down.
- Enter and Space press from the center of the surface.
- Shows no hover when a surface arrives under a pointer that has not moved.
- Never re-renders on pointer movement, and never measures layout on a move. The
  rect is measured on enter and on press, and marked stale on scroll or resize.
  Writes happen at most once per animation frame.
- Ignores touch for hover, and does nothing unless `(any-hover: hover)`.
- Under `prefers-reduced-motion: reduce` the durations drop to 1ms. The glow and
  the release still render.
- Takes `press: false` for hover only, for a surface that grows or shrinks when
  it is pressed, such as an expandable tile.
- Skips events that come from a control inside the element (`nested`), so a
  button inside a tile shows its own hover and press and the tile shows none.
  The check walks `composedPath()`, so it also works across shadow roots.
- Returns `detach`, which removes every listener and every property it wrote.

## Add it to a new component

### 1. Style it in Sass

Call the mixin on the element that is painted. It owns the color layers, timing
and the media queries.

```scss
@use '@carbon/styles/scss/motion' as motion;

.my-component {
  @include motion.hover-press(
    $hover: $layer-hover,
    $press: $layer-selected-hover
  );
}
```

Options:

| Option          | Default                              | Use                                                                                   |
| --------------- | ------------------------------------ | ------------------------------------------------------------------------------------- |
| `$hover`        | required                             | Color of the hover.                                                                   |
| `$press`        | `$hover`                             | Color of the press. `false` for hover only.                                           |
| `$duration`     | `fast-02`                            | A duration token name. How long the hover takes to arrive.                            |
| `$duration-out` | `fast-01`                            | A duration token name. How long the hover takes to leave.                             |
| `$easing`       | `(name: standard, mode: productive)` | Passed to `motion()`.                                                                 |
| `$part`         | `''`                                 | A selector suffix, when the painted part is not the element the mixin is included on. |
| `$keep`         | `null`                               | Transitions the component already has, so they are not lost.                          |

The effect is a `background-image`, so it paints above the element's background
color and below its content, border and inset focus ring. Under forced colors
the gradients are removed.

Use a hover and press color that keeps text at 4.5:1 in white, g10, g90 and
g100. Check the press color at each layer, not only at layer 01. `layer-active`
does not meet it on every layer in g90 and g100, which is why Tile uses
`layer-selected-hover` for its press.

Keep the existing focus ring, and keep disabled styling out of the selector. The
mixin never styles `:disabled`, `[disabled]` or `[aria-disabled='true']`.

### 2. Attach it in React

```tsx
import { useHoverPress } from '../../internal/motion/useHoverPress';

const ref = useRef<HTMLButtonElement>(null);
useHoverPress(ref, { disabled });

return <button ref={ref} disabled={disabled} />;
```

If the component already has a ref, merge it with `useMergedRefs`. See
`ButtonBase.tsx`.

### 3. Attach it in Web Components

```ts
import { HoverPressController } from '../../globals/controllers/hover-press-controller';

class CDSMyComponent extends LitElement {
  private _hoverPress = new HoverPressController(this, {
    surface: (host) => host.shadowRoot?.querySelector('#surface'),
    disabled: (host) => host.disabled,
  });
}
```

The controller looks the surface up after every update and re-attaches only when
the node or its disabled state changed. That matters when a re-render replaces
the node, such as `cds-button` swapping `<button>` for `<a>` when `href` is set.

### 4. Test it

At minimum, for each framework, test that it:

- attaches on mount and cleans up on unmount
- attaches nothing when disabled, and attaches once enabled
- never hovers on touch
- leaves a nested control to its own hover and press
- holds the press until release, and presses from the keyboard

The shared function has its own tests in
`packages/motion/__tests__/hover-press-test.ts`. Use the React and Web
Components tests for Button and Tile as templates.

## Where inputs come from

| Input                         | Passed in how                                                                                                           |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `disabled`                    | An option on `attachHoverPress`, and re-checked on every event from the element.                                        |
| `nested`                      | An option. The default selector (`HOVER_PRESS_NESTED`) covers links, buttons, form controls and interactive ARIA roles. |
| Pointer position              | Read from the event. `localPoint` turns it into 0–1 fractions of the element.                                           |
| Colors and timing             | Not passed to JavaScript. Sass reads them from tokens.                                                                  |
| Reduced motion, hover support | Read inside `attachHoverPress` with `matchMedia`.                                                                       |
