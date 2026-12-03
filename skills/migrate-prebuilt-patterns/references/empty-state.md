# EmptyStates → EmptyState

Example folder: `EmptyState`. Files and dependencies are in
[inventory.md](inventory.md).

Import `styles/_empty-state.scss` from the project's Sass entry. The component
renders the class `cds--empty-state`. The SCSS builds its selectors from the
Carbon prefix, so it matches when the prefix is `cds`.

## Variants

`NoDataEmptyState`, `NotFoundEmptyState`, `UnauthorizedEmptyState`,
`ErrorEmptyState`, `NotificationsEmptyState` and `NoTagsEmptyState` all migrate
to the single `EmptyState`. The old variants bundled their own illustration. The
new component does not, so pass `illustration` yourself. Copy the matching SVG
from `EmptyState/assets/` into the project and import it as a URL (this needs
the bundler to support SVG imports; otherwise use a component or an existing
asset):

| Old variant               | Illustration to copy |
| ------------------------- | -------------------- |
| `NoDataEmptyState`        | `no-data.svg`        |
| `NotFoundEmptyState`      | `not-found.svg`      |
| `UnauthorizedEmptyState`  | `unauthorized.svg`   |
| `ErrorEmptyState`         | `error.svg`          |
| `NotificationsEmptyState` | `notification.svg`   |
| `NoTagsEmptyState`        | none. Ask the user.  |

Ask before choosing an illustration if the user may prefer a Carbon pictogram
(`illustration` also accepts a component). `illustrationTheme` is removed, so
there is no light or dark switch; mention this if the project used it.
`EmptyStateV2` is not covered here. Ask the user.

## Prop map

| Old                                    | New                                                                                                                      |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Import from `@carbon/ibm-products`     | Import `EmptyState` from your copied file                                                                                |
| `title`, `subtitle`, `action`, `link`  | Unchanged. `action` is `{ text, onClick }`; `link` is `{ text, href, target }`.                                          |
| `illustration` (URL string)            | `illustration` accepts a URL string or a component (for example a pictogram)                                             |
| `size` (`lg` or `sm`)                  | `size` (`md` or `sm`). Map `lg` to `md`.                                                                                 |
| `illustrationDescription`              | Removed. The alt text is the `title`. Edit the copied file to change it.                                                 |
| `illustrationPosition`                 | Removed. The illustration is always above the text.                                                                      |
| `headingAs`, `v2`, `illustrationTheme` | Removed.                                                                                                                 |
| `className`                            | Ignored. The root `div` sets its own `className` after spreading props. Edit the copied file if you need a custom class. |
| `action.kind`                          | Ignored. The button is always `tertiary`.                                                                                |

The component forwards a ref to its root `div`.

## Example

```jsx
// Before
<EmptyState title="No data" subtitle="Add some." size="lg" illustration={img} action={{ text: 'Add', onClick: add }} />

// After
<EmptyState title="No data" subtitle="Add some." size="md" illustration={img} action={{ text: 'Add', onClick: add }} />
```
