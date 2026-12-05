# CreateSidePanel

Example folder: `CreateSidePanel`. Files and dependencies are in
[inventory.md](inventory.md).

**Imports and styles.** Import `SidePanel` from `@carbon/react` when the
installed version exports it, and in `styles/_create-side-panel.scss` use
`@use '@carbon/styles/scss/components/side-panel'`. If the installed
`@carbon/react` does not export `SidePanel`, keep `SidePanel` from
`@carbon/ibm-products` and the `@carbon/ibm-products/scss/components/SidePanel`
`@use`, and tell the user it must stay installed for this.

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
