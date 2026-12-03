# Pattern inventory

Source root: `packages/react/src/examples/` in `carbon-design-system/carbon`
(`main` branch). Paths below are relative to that root.

The references were last checked against commit
`af65b0bca5d1b9ed3e1812dc9d49a604517cc403`. If the commit you fetch is newer,
step 5 of the workflow in `SKILL.md` applies.

Copy only the files listed. Never copy `preview-components/`.

| Old export (`@carbon/ibm-products`)                                                                                                                                | Example folder          | Files to copy                                                                                                               | Extra dependencies                                    | Remaining `ibm-products` dependency                                                                                           | Reference                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------- | --------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| `AboutModal`                                                                                                                                                       | `AboutModal`            | `components/AboutModal.tsx`, `_about-modal.scss`                                                                            | none                                                  | none                                                                                                                          | [about-modal.md](about-modal.md)                         |
| `APIKeyModal`                                                                                                                                                      | `GenerateAnAPIKey`      | `components/GenerateAnAPIKey.tsx`, `components/APIKeyDownloader.tsx`, `index.scss`                                          | `classnames`                                          | none. `index.scss` has an unused `$prefix: 'c4p'` and demo `body` and `.example-container` rules to delete.                   | [generate-an-api-key.md](generate-an-api-key.md)         |
| `CreateTearsheet`                                                                                                                                                  | `CreateTearsheet`       | `components/CreateTearsheet.tsx`, `CreateTearsheetStep.tsx`, `CreateTearsheetContext.tsx`, `styles/_create-tearsheet.scss`  | `@carbon/utilities-react`, `classnames`               | `preview__Tearsheet` in `CreateTearsheet.tsx`. SCSS `@use`s ibm-products `Tearsheet` and `EmptyStates`.                       | [create-tearsheet.md](create-tearsheet.md)               |
| `CreateFullPage`                                                                                                                                                   | `CreateFullPage`        | `components/CreateFullPage.jsx`, `CreateFullPageStep.jsx`, `CreateInfluencer.tsx`, `index.scss`                             | `@carbon/utilities-react`, `classnames`, `prop-types` | `preview__PageHeader` in `CreateFullPage.jsx`. SCSS `@use`s ibm-products `PageHeader`.                                        | [create-full-page.md](create-full-page.md)               |
| `CreateModal`                                                                                                                                                      | `CreateModal`           | `components/CreateModal.tsx`, `_story-styles.scss`                                                                          | `classnames`                                          | none                                                                                                                          | [create-modal.md](create-modal.md)                       |
| `CreateSidePanel`                                                                                                                                                  | `CreateSidePanel`       | `components/CreateSidePanel.tsx`, `styles/_create-side-panel.scss`                                                          | none                                                  | `SidePanel` from `@carbon/ibm-products`. Expected remaining dependency. SCSS `@use`s ibm-products `SidePanel`.                | [create-side-panel.md](create-side-panel.md)             |
| `CreateTearsheetNarrow`                                                                                                                                            | `CreateTearsheetNarrow` | `components/CreateTearsheetNarrow.tsx`, `styles/_create-tearsheet-narrow.scss`                                              | none                                                  | `preview__Tearsheet` in the component.                                                                                        | [create-tearsheet-narrow.md](create-tearsheet-narrow.md) |
| `ExportModal`                                                                                                                                                      | `ExportModal`           | `components/ExportModal.tsx`, `_story-styles.scss`                                                                          | none                                                  | none                                                                                                                          | [export-modal.md](export-modal.md)                       |
| `ImportModal`                                                                                                                                                      | `ImportAndUpload`       | `components/ImportAndUpload.tsx`, `_story-styles.scss`                                                                      | none                                                  | none                                                                                                                          | [import-and-upload.md](import-and-upload.md)             |
| `RemoveModal`                                                                                                                                                      | `DeleteAndRemove`       | `components/DeleteAndRemove.tsx`, `components/utils.ts`                                                                     | none                                                  | none                                                                                                                          | [delete-and-remove.md](delete-and-remove.md)             |
| `EmptyStates` (`EmptyState`, `NoDataEmptyState`, `NotFoundEmptyState`, `UnauthorizedEmptyState`, `ErrorEmptyState`, `NotificationsEmptyState`, `NoTagsEmptyState`) | `EmptyState`            | `components/EmptyState.jsx`, `styles/_empty-state.scss`, plus the matching `assets/*.svg` for a variant (see the reference) | `prop-types`, `classnames`                            | none                                                                                                                          | [empty-state.md](empty-state.md)                         |
| `MultiAddSelect`                                                                                                                                                   | `AddSelect`             | `components/MultiAddSelect/MultiAddSelect.tsx`, `components/MultiAddSelect/MultiAddSelect.scss`                             | `prop-types`, `classnames`                            | `preview__AddSelect`, `preview__Tearsheet`, `AddSelectData`, `AddSelectItem`, `NoDataEmptyState`. SCSS uses the `c4p` prefix. | [multi-add-select.md](multi-add-select.md)               |
| `SingleAddSelect`                                                                                                                                                  | `AddSelect`             | `components/SingleAddSelect/SingleAddSelect.tsx`                                                                            | `prop-types`, `classnames`                            | `preview__AddSelect`, `preview__Tearsheet`, `AddSelectData`, `AddSelectItem`.                                                 | [single-add-select.md](single-add-select.md)             |

## Notes on the files

- `_story-styles.scss` is listed only where it holds the real `.create-modal*`,
  `.export-modal__*` or `.import-and-upload-modal__*` rules that the copied
  component uses. Other `_story-styles.scss` files are Storybook-only.
- `GenerateAnAPIKey/_story-styles.scss` duplicates the `apikey-modal-pattern`
  rules already in `index.scss`, without the demo rules. Do not copy it.
- `CreateTearsheet/styles/_story-styles.scss` has `create-tearsheet-step`
  fieldset rules. Copy it if the steps look unstyled.
- `EmptyState/assets/*.svg` are the replacement illustrations for the old
  variants. Copy only the one that matches a variant the project uses (mapping
  in [empty-state.md](empty-state.md)). Otherwise do not copy them.
- `CreateFullPage/_storybook-styles.scss` is Storybook-only. Do not copy it.
- `AboutModal/_story-styles.scss` only `@use`s `_about-modal.scss`. Copy
  `_about-modal.scss` and skip it. `AboutModal/assets/*` are demo logos. Do not
  copy them.
- The component files in `components/` that import a stylesheet directly are
  `GenerateAnAPIKey.tsx` (`../index.scss`) and the AddSelect examples. For the
  rest, import the copied stylesheet from the project's own Sass entry.

## No pattern yet

These have no example in the repository. Stop and tell the user:

- `EditTearsheet`, `EditTearsheetNarrow`, `EditSidePanel`, `EditFullPage`
- `Datagrid` (planned: `@carbon/tanstack-carbon`)

## Handled by codemods, not this skill

`Tearsheet`, `PageHeader` and `Coachmark` already ship from `@carbon/react`. Use
`npx @carbon/upgrade migrate` with `ibm-products-update-tearsheet`,
`ibm-products-update-page-header-composable` or `ibm-products-update-coachmark`.
