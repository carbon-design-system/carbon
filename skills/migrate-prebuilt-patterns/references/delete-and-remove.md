# RemoveModal → DeleteAndRemove

Example folder: `DeleteAndRemove`. Files and dependencies are in
[inventory.md](inventory.md).

Copy both `components/DeleteAndRemove.tsx` and `components/utils.ts`. The
component imports `./utils`. There is no style file to copy.

## Prop map

| Old (`RemoveModal`)                                                                              | New (`DeleteAndRemove`)                                                                                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Import from `@carbon/ibm-products`                                                               | Import `DeleteAndRemove` from your copied file                                                                                                                                                                                          |
| `onClose`                                                                                        | `onRequestClose`                                                                                                                                                                                                                        |
| `onRequestSubmit`                                                                                | `onRequestSubmit()`. Check the call sites; the new prop takes no arguments.                                                                                                                                                             |
| `title`                                                                                          | `modalHeading` (required)                                                                                                                                                                                                               |
| `label`                                                                                          | `modalLabel`                                                                                                                                                                                                                            |
| `body`                                                                                           | Render as `children`                                                                                                                                                                                                                    |
| `primaryButtonText`, `secondaryButtonText`, `primaryButtonDisabled`, `open`                      | Unchanged                                                                                                                                                                                                                               |
| `textConfirmation`, `resourceName`, `inputLabelText`, `inputPlaceholderText`, `inputInvalidText` | No built-in confirmation. Render a `TextInput` in `children` and set `primaryButtonDisabled` until it matches.                                                                                                                          |
| `primaryDangerDescription`, `iconDescription`, `preventCloseOnClickOutside`                      | Removed. Ask the user.                                                                                                                                                                                                                  |
| `portalTarget`, `className`                                                                      | Removed. Ask the user.                                                                                                                                                                                                                  |
| —                                                                                                | New: `danger`, `size`, `onSecondarySubmit`, `loadingStatus` (`inactive`, `active`, `finished`, `error`), `loadingDescription`, `onLoadingSuccess`, `showSuccessNotification`, `successNotificationTitle`, `successNotificationSubtitle` |

Drive `loadingStatus` from your async delete: set `active` when it starts and
`finished` or `error` when it ends. Set `danger` for destructive deletes.

## Example

```jsx
// Before
<RemoveModal open={open} onClose={close} title="Delete project" body="This cannot be undone." onRequestSubmit={remove} />

// After
<DeleteAndRemove
  open={open}
  onRequestClose={close}
  onRequestSubmit={remove}
  modalHeading="Delete project"
  primaryButtonText="Delete"
  danger
  loadingStatus={status}
>
  <p>This cannot be undone.</p>
</DeleteAndRemove>
```
