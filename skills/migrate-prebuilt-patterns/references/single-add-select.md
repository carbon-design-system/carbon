# SingleAddSelect

Example folder: `AddSelect`. Files and dependencies are in
[inventory.md](inventory.md).

Copy `components/SingleAddSelect/SingleAddSelect.tsx`. It has no style file of
its own.

**Imports.**

- `Tearsheet`: import from `@carbon/react`.
- `AddSelectData`, `AddSelectItem`: import from `@carbon/utilities`. Add it to
  the extra dependencies.
- `AddSelect`: import from `@carbon/react` when the installed version exports
  it. If it does not, keep `preview__AddSelect as AddSelect` from
  `@carbon/ibm-products`, and tell the user it must stay installed for this.

**Styles.** Load `@carbon/styles/scss/components/add-select` and
`@carbon/styles/scss/components/Tearsheet` from the project's stylesheet (skip
them if it already loads all of `@carbon/styles`).

For hierarchy variants, copy `SingleAddSelectWithHierarchy` or
`AddSingleItemFromHierarchy` (with its `.scss`) instead, only if the user's code
matches.

## Prop map

| Old                                                                                                                                                          | New                                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| Import from `@carbon/ibm-products`                                                                                                                           | Import `SingleAddSelect` from your copied file                                       |
| `onClose`                                                                                                                                                    | The component calls `setOpen(false)`. Pass `setOpen`.                                |
| `onCloseButtonText`, `onSubmitButtonText`                                                                                                                    | `secondaryButtonText`, `primaryButtonText`                                           |
| `searchResultsLabel`                                                                                                                                         | `searchResultsTitle`                                                                 |
| `open`, `items`, `title`, `description`, `itemsLabel`, `globalSearchLabel`, `globalSearchPlaceholder`, `noResultsTitle`, `noResultsDescription`, `className` | Unchanged                                                                            |
| `onSubmit` (no arguments)                                                                                                                                    | `onSubmit(itemId, value)`                                                            |
| `noTearsheet`                                                                                                                                                | Removed. The example always renders in a tearsheet. Ask the user.                    |
| —                                                                                                                                                            | New: `setOpen` (required), `successNotificationTitle`, `successNotificationSubtitle` |

## Example

```jsx
// Before
<SingleAddSelect open={open} onClose={() => setOpen(false)} items={items} onSubmit={save} />

// After
<SingleAddSelect
  open={open}
  setOpen={setOpen}
  items={items}
  onSubmit={(id, value) => save(id)}
  primaryButtonText="Add"
  secondaryButtonText="Cancel"
/>
```
