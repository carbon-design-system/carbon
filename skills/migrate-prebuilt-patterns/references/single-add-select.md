# SingleAddSelect

Example folder: `AddSelect`. Files and dependencies are in
[inventory.md](inventory.md).

Copy `components/SingleAddSelect/SingleAddSelect.tsx`. It has no style file of
its own.

**Expected remaining dependency.** The component imports `preview__AddSelect`,
`preview__Tearsheet`, `AddSelectData` and `AddSelectItem` from
`@carbon/ibm-products`. AddSelect is not exported from `@carbon/react`. Tell the
user that `@carbon/ibm-products` must stay installed, together with its
AddSelect, Tearsheet and EmptyStates styles (see `AddSelect/_story-styles.scss`
in the Carbon repo for the `@use` lines). Do not try to replace them.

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
