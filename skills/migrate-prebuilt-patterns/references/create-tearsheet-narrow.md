# CreateTearsheetNarrow

Example folder: `CreateTearsheetNarrow`. Files and dependencies are in
[inventory.md](inventory.md).

`Tearsheet` comes from `@carbon/react`, so the pattern needs no
`@carbon/ibm-products` dependency. In `CreateTearsheetNarrow.tsx`, use
`import { Tearsheet } from '@carbon/react'` (merge it into the existing
`@carbon/react` import). Import `styles/_create-tearsheet-narrow.scss` from the
project's Sass entry, and make sure the Tearsheet styles from `@carbon/styles`
are loaded.

## Prop map

| Old                                                                                                                                                          | New                                                                                                       |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| Import from `@carbon/ibm-products`                                                                                                                           | Import `CreateTearsheetNarrow` from your copied file                                                      |
| `onRequestClose`                                                                                                                                             | `onClose`                                                                                                 |
| `primaryButtonText`                                                                                                                                          | `submitButtonText`                                                                                        |
| `secondaryButtonText`                                                                                                                                        | `cancelButtonText`                                                                                        |
| `verticalPosition`                                                                                                                                           | Removed. Ask the user.                                                                                    |
| `open`, `title`, `label`, `description`, `formTitle`, `formDescription`, `disableSubmit`, `selectorPrimaryFocus`, `onRequestSubmit`, `className`, `children` | Unchanged                                                                                                 |
| —                                                                                                                                                            | New: `setOpen`, `hasCloseIcon`, `closeIconDescription`, `headerActions`, `decorator`, `launcherButtonRef` |

Pass `setOpen` so the tearsheet can close itself after submit or cancel.

## Example

```jsx
// Before
<CreateTearsheetNarrow
  open={open}
  title="Create"
  primaryButtonText="Create"
  secondaryButtonText="Cancel"
  onRequestClose={() => setOpen(false)}
  onRequestSubmit={create}
>
  …
</CreateTearsheetNarrow>

// After
<CreateTearsheetNarrow
  open={open}
  setOpen={setOpen}
  title="Create"
  submitButtonText="Create"
  cancelButtonText="Cancel"
  onClose={() => setOpen(false)}
  onRequestSubmit={create}
>
  …
</CreateTearsheetNarrow>
```
