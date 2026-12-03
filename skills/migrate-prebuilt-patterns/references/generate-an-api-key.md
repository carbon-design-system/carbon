# APIKeyModal → GenerateAnAPIKey

Example folder: `GenerateAnAPIKey`. Files and dependencies are in
[inventory.md](inventory.md).

Import the copied styles: `GenerateAnAPIKey.tsx` already imports
`../index.scss`, so keep `index.scss` one level above `components/` (or fix that
import path). `index.scss` already contains the `apikey-modal-pattern__*`
message classes, so you do not need `_story-styles.scss`. Delete the `body` and
`.example-container` blocks from your copy: they are demo rules, and `body`
would restyle the whole app.

## Prop map

| Old (`APIKeyModal`)                                                                                                        | New (`GenerateAnAPIKey`)                                                                               |
| -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `onClose`                                                                                                                  | `onRequestClose`                                                                                       |
| `onRequestGenerate(name)`, `onRequestEdit(name)`                                                                           | `onRequestSubmit()`. Read the name from your own state.                                                |
| `generateTitle`                                                                                                            | `modalHeading`                                                                                         |
| `generateButtonText`, `editButtonText`                                                                                     | `primaryButtonText`                                                                                    |
| `closeButtonText`                                                                                                          | `secondaryButtonText`                                                                                  |
| `loading`, `loadingText`                                                                                                   | Render `<InlineLoading description="…">` in children. Disable the button with `primaryButtonDisabled`. |
| `apiKey`                                                                                                                   | `apiKey`, plus `apiKeyLoaded` (boolean)                                                                |
| `copyIconDescription`, `onCopy`                                                                                            | Same names                                                                                             |
| `modalLabel`, `nextStepButtonText`, `previousStepButtonText`, `customSteps`, `className`, `open`                           | Unchanged                                                                                              |
| `nameRequired`, `nameLabel`, `namePlaceholder`, `nameHelperText`, `apiKeyName`                                             | `<TextInput>` in children                                                                              |
| `apiKeyLabel`, `hasAPIKeyVisibilityToggle`, `helperText`, `showAPIKeyLabel`, `hideAPIKeyLabel`                             | `<PasswordInput readOnly>` in children                                                                 |
| `generateSuccessMessage`, `editSuccessMessage`, `editSuccess`                                                              | `<CheckmarkFilled>` + `<p>` in children, driven by your state                                          |
| `error`, `errorText`                                                                                                       | `<ErrorFilled>` + `<p>` in children, driven by your state                                              |
| `hasDownloadLink`, `downloadBodyText`, `downloadFileName`, `downloadFileType`, `downloadLinkText`, `downloadLinkLabel`     | `<APIKeyDownloader body fileName fileType linkText downloadLinkLabel apiKey />` in children            |
| `editing`                                                                                                                  | No prop. Same component, `primaryButtonText="Save"`, edit children.                                    |
| `body`, `portalTarget`, `launcherButtonRef`, `generateSuccessTitle`, `editSuccessTitle`, `copyButtonText`, `copyErrorText` | No equivalent. Ask the user.                                                                           |

New props: `apiKeyLoaded`, `onRequestSubmit`, `primaryButtonDisabled`.

The example has no `loadingStatus` or `loadingDescription` prop. Do not pass
them. Check `GenerateAnAPIKeyProps` in the copied file if unsure.

## Pattern

The modal has two states. Keep `apiKey` and `name` in state. Before a key
exists, render the name `TextInput` and, while loading, an `InlineLoading`.
After the key exists, set `apiKeyLoaded`, pass `apiKey`, render the
`PasswordInput`, `APIKeyDownloader` and a success message. Switch
`primaryButtonText` and `onRequestSubmit` between "generate" and "copy" the same
way.

```jsx
// Before
<APIKeyModal
  open={open}
  onClose={handleClose}
  generateTitle="Generate an API key"
  generateButtonText="Generate API key"
  closeButtonText="Close"
  nameRequired
  nameLabel="Name your application"
  loading={loading}
  loadingText="Generating..."
  apiKey={apiKey}
  onRequestGenerate={generate}
/>

// After
<GenerateAnAPIKey
  open={open}
  onRequestClose={handleClose}
  modalHeading="Generate an API key"
  primaryButtonText="Generate API key"
  secondaryButtonText="Close"
  primaryButtonDisabled={loading || name.length === 0}
  apiKeyLoaded={!!apiKey}
  apiKey={apiKey}
  onRequestSubmit={generate}
>
  <TextInput
    id="app-name"
    labelText="Name your application"
    value={name}
    onChange={(e) => setName(e.target.value)}
    disabled={loading}
    data-modal-primary-focus
  />
  {loading && <InlineLoading description="Generating..." />}
</GenerateAnAPIKey>
```

For the `apiKey` state, also render the key, downloader and success message in
children and switch the button to copy. A full worked example is in the Carbon
repo at
`packages/react/src/examples/GenerateAnAPIKey/preview-components/Generate.tsx`
(read it for reference only; do not copy it).
