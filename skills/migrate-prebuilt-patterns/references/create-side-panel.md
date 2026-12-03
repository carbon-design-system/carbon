# CreateSidePanel

Example folder: `CreateSidePanel`. Files and dependencies are in
[inventory.md](inventory.md).

**Expected remaining dependency.** `CreateSidePanel.tsx` imports `SidePanel`
from `@carbon/ibm-products`, and `styles/_create-side-panel.scss` `@use`s
`@carbon/ibm-products/scss/components/SidePanel`. `SidePanel` has no
`@carbon/react` equivalent in v11, and this skill does not assume one in v12.
Tell the user that `@carbon/ibm-products` must stay installed for `SidePanel`.
Do not try to replace `SidePanel`.

## Prop map

| Old                                                                                                                                                                                                                             | New                                                                    |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Import from `@carbon/ibm-products`                                                                                                                                                                                              | Import `CreateSidePanel` from your copied file                         |
| `slug`                                                                                                                                                                                                                          | `decorator`                                                            |
| `description`                                                                                                                                                                                                                   | Removed. Use `subtitle`, or `formDescription` for text above the form. |
| `open`, `title`, `subtitle`, `formTitle`, `formDescription`, `primaryButtonText`, `secondaryButtonText`, `disableSubmit`, `selectorPageContent`, `selectorPrimaryFocus`, `onRequestClose`, `onRequestSubmit`, `id`, `className` | Unchanged. `selectorPrimaryFocus` is now optional.                     |
| —                                                                                                                                                                                                                               | New: `label`, `launcherButtonRef`                                      |

`onRequestSubmit` may now return a promise. The component forwards a ref to its
root `div`.

## Example

```jsx
import { CreateSidePanel } from './components/CreateSidePanel/CreateSidePanel';

<CreateSidePanel
  open={open}
  title="Create"
  formTitle="Details"
  primaryButtonText="Create"
  secondaryButtonText="Cancel"
  selectorPageContent="#main-content"
  onRequestClose={() => setOpen(false)}
  onRequestSubmit={create}>
  …fields
</CreateSidePanel>;
```
