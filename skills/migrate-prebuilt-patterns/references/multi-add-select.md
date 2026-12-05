# MultiAddSelect

Example folder: `AddSelect`. Files and dependencies are in
[inventory.md](inventory.md).

Copy `components/MultiAddSelect/MultiAddSelect.tsx` and the `.scss` beside it.
The component imports `./MultiAddSelect.scss` itself.

**Imports.**

- `Tearsheet`: import from `@carbon/react`.
- `AddSelectData`, `AddSelectItem`: import from `@carbon/utilities`. Add it to
  the extra dependencies.
- `NoDataEmptyState`: use the copied `EmptyState` pattern instead (see
  [empty-state.md](empty-state.md)).
- `AddSelect`: import from `@carbon/react` when the installed version exports
  it. If it does not, keep `preview__AddSelect as AddSelect` from
  `@carbon/ibm-products`, and tell the user it must stay installed for this.

**Styles.** In the SCSS, load `@carbon/styles/scss/components/add-select` and
`@carbon/styles/scss/components/Tearsheet` instead of the `@carbon/ibm-products`
styles (skip them if the project already loads all of `@carbon/styles`). When
`AddSelect` comes from `@carbon/react`, delete the `$c4p-prefix` variable and
the `.#{$c4p-prefix}--add-select__next-column` rule from the copied `.scss`,
because that class only exists in `@carbon/ibm-products`.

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
