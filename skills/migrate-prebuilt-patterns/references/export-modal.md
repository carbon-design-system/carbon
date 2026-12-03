# ExportModal

Example folder: `ExportModal`. Files and dependencies are in
[inventory.md](inventory.md).

Import `_story-styles.scss` from the project's Sass entry. It holds the
`export-modal__*` rules the component uses.

## Prop map

| Old                                                                                                                                                                             | New                                                                                                                                    |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Import from `@carbon/ibm-products`                                                                                                                                              | Import `ExportModal` from your copied file                                                                                             |
| `onRequestSubmit`                                                                                                                                                               | `onSubmit`                                                                                                                             |
| `body`                                                                                                                                                                          | Render as `children`                                                                                                                   |
| `filename`, `inputType`, `inputLabel`, `invalidInputText`, `validExtensions`, `preformattedExtensions`, `preformattedExtensionsLabel`, `hidePasswordLabel`, `showPasswordLabel` | The file name input and extension picker are gone. Render your own `TextInput` or `Dropdown` as `children`, and validate in your code. |
| `open`, `onClose`, `title`, `primaryButtonText`, `secondaryButtonText`, `loading`, `loadingMessage`, `successful`, `successMessage`, `error`, `errorMessage`                    | Unchanged                                                                                                                              |
| `portalTarget`, `triggerButtonRef`, `className`                                                                                                                                 | Removed. Ask the user.                                                                                                                 |
| —                                                                                                                                                                               | New: `primaryButtonDisabled`, `preventCloseOnClickOutside`, `size` (`xs`/`sm`/`md`/`lg`)                                               |

`onSubmit` takes no arguments. Read the file name and extension from your own
state. Disable the primary button with `primaryButtonDisabled` until the input
is valid.

## Example

```jsx
// Before
<ExportModal
  open={open}
  onClose={close}
  title="Export"
  filename="report"
  validExtensions={['pdf', 'csv']}
  onRequestSubmit={(name) => exportFile(name)}
/>

// After
<ExportModal
  open={open}
  onClose={close}
  title="Export"
  primaryButtonDisabled={!isValid}
  onSubmit={() => exportFile(`${name}.${ext}`)}
>
  <TextInput id="export-name" labelText="File name" value={name} onChange={…} />
</ExportModal>
```
