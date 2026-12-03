# MultiAddSelect

Example folder: `AddSelect`. Files and dependencies are in
[inventory.md](inventory.md).

Copy `components/MultiAddSelect/MultiAddSelect.tsx` and the `.scss` beside it.
The component imports `./MultiAddSelect.scss` itself.

**Expected remaining dependency.** The component imports `preview__AddSelect`,
`preview__Tearsheet`, `AddSelectData`, `AddSelectItem` and `NoDataEmptyState`
from `@carbon/ibm-products`, and its SCSS targets the `c4p` class prefix.
AddSelect is not exported from `@carbon/react`. Tell the user that
`@carbon/ibm-products` must stay installed, and that its AddSelect, Tearsheet
and EmptyStates styles are still needed (see `AddSelect/_story-styles.scss` in
the Carbon repo for the `@use` lines). Do not try to replace them.

The folder `components/` also holds variants. Copy a variant only if the user's
code matches it:

| Variant folder                                                                       | Use when                       |
| ------------------------------------------------------------------------------------ | ------------------------------ |
| `MultiAddSelectWithHierarchy`, `MultiAddSelectWithHierarchyNoSelectAll`              | Items are nested               |
| `MultiAddSelectWithModifiers`                                                        | Sorting and filtering          |
| `MultiAddSelectWithColumnActions`, `MultiAddSelectWithGlobalActions`                 | Column or global filters       |
| `MultiAddSelectWithDataTable`, `MultiSelectWithBulkActions`, `MultiSelectWithScroll` | Table, bulk actions, scrolling |
| `NonHierarchicalWithPeekInsideItem`                                                  | Peek inside an item            |

## Prop map

| Old                                                                                                                                                                                                                                          | New                                                                                                           |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Import from `@carbon/ibm-products`                                                                                                                                                                                                           | Import `MultiAddSelect` from your copied file                                                                 |
| `onClose`                                                                                                                                                                                                                                    | `setOpen(false)` is called by the component. Pass `setOpen`.                                                  |
| `onCloseButtonText`, `onSubmitButtonText`                                                                                                                                                                                                    | `secondaryButtonText`, `primaryButtonText`                                                                    |
| `open`, `items`, `onSubmit`, `title`, `description`, `itemsLabel`, `globalSearchLabel`, `globalSearchPlaceholder`, `searchResultsTitle`, `noResultsTitle`, `noResultsDescription`, `noSelectionTitle`, `noSelectionDescription`, `className` | Unchanged                                                                                                     |
| `onSubmit` (no arguments)                                                                                                                                                                                                                    | `onSubmit(itemIds, values)`                                                                                   |
| `noTearsheet`, `globalFilters`, `globalFiltersIconDescription`, `globalFiltersPlaceholderText`, `globalFiltersPrimaryButtonText`, `globalFiltersSecondaryButtonText`, `columnInputPlaceholder`, `illustrationTheme`, `influencerTitle`       | Removed from the base example. Check the variant list above, or ask the user.                                 |
| —                                                                                                                                                                                                                                            | New: `setOpen` (required), `selectionSummaryTitle`, `successNotificationTitle`, `successNotificationSubtitle` |

## Example

```jsx
// Before
<MultiAddSelect open={open} onClose={() => setOpen(false)} items={items} onSubmit={save} />

// After
<MultiAddSelect
  open={open}
  setOpen={setOpen}
  items={items}
  onSubmit={(ids, values) => save(ids)}
  primaryButtonText="Add"
  secondaryButtonText="Cancel"
/>
```
