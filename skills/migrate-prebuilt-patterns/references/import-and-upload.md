# ImportModal → ImportAndUpload

Example folder: `ImportAndUpload`. Files and dependencies are in
[inventory.md](inventory.md).

Import `_story-styles.scss` from the project's Sass entry. It holds the
`import-and-upload-modal__*` rules the component uses.

## Prop map

| Old (`ImportModal`)                                                                                                                                                                                                  | New (`ImportAndUpload`)                                                                                  |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Import from `@carbon/ibm-products`                                                                                                                                                                                   | Import `ImportAndUpload` from your copied file                                                           |
| `onRequestSubmit`                                                                                                                                                                                                    | `onSubmit(files)`. `files` is an array of `FileData` objects (an interface declared in the copied file). |
| `open`, `onClose`, `title`, `description`, `primaryButtonText`, `secondaryButtonText`, `accept`, `maxFileSize`, `fileDropHeader`                                                                                     | Unchanged. `description` and `fileDropHeader` are required.                                              |
| `inputLabel`                                                                                                                                                                                                         | `urlInputLabel`                                                                                          |
| `defaultErrorHeader`, `defaultErrorBody`, `fetchErrorHeader`, `fetchErrorBody`, `invalidFileTypeErrorHeader`, `invalidFileTypeErrorBody`, `maxFileSizeErrorHeader`, `maxFileSizeErrorBody`, `invalidIconDescription` | Removed. Messages are inside the component. Edit the copied file to change the text.                     |
| `fileDropLabel`, `fileUploadLabel`, `hideInputLabel`, `inputButtonIcon`, `inputButtonText`, `inputId`, `inputPlaceholder`                                                                                            | Removed. Edit the copied file if you need to change them.                                                |
| `portalTarget`, `className`                                                                                                                                                                                          | Removed. Ask the user.                                                                                   |
| —                                                                                                                                                                                                                    | New: `preventCloseOnClickOutside`, `size` (`xs`/`sm`/`md`/`lg`)                                          |

`maxFileSize` is in bytes, default 500000.

## Example

```jsx
// Before
<ImportModal open={open} onClose={close} description="Pick a file" onRequestSubmit={upload} />

// After
<ImportAndUpload
  open={open}
  onClose={close}
  description="Pick a file"
  fileDropHeader="Drag and drop files here or click to upload"
  accept={['.json']}
  onSubmit={(files) => upload(files)}
/>
```
