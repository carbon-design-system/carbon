# CreateTearsheetNarrow

Example folder: `CreateTearsheetNarrow`. Files and dependencies are in
[inventory.md](inventory.md).

The component imports `preview__Tearsheet` from `@carbon/ibm-products`. Flag it
as an expected remaining dependency; keep `@carbon/ibm-products` installed.
Import `styles/_create-tearsheet-narrow.scss` from the project's Sass entry.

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
