# CreateFullPage

Example folder: `CreateFullPage`. Files and dependencies are in
[inventory.md](inventory.md).

Import `index.scss` from the project's Sass entry. Delete its demo blocks
(`.example-container` and `.create-full-page-stories__viewport*`).

`PageHeader` comes from `@carbon/react`, so the pattern needs no
`@carbon/ibm-products` dependency:

- In `CreateFullPage.jsx`, use `import { PageHeader } from '@carbon/react'`
  (merge it into the existing `@carbon/react` import). The `PageHeader.Root`,
  `.BreadcrumbBar`, `.BreadcrumbOverflow` and `.Content` usage stays as is.
- In `index.scss`, use `@use '@carbon/styles/scss/components/page-header'`. Skip
  it if the project already loads all of `@carbon/styles`.

The example is JavaScript (`.jsx`); keep it as is, or convert it if the project
is strict TypeScript and ask first.

`CreateFullPage` wraps itself in `StepProvider`, so you do not add one.

## Prop map

| Old                                                                                                                                                                                                                                                                                                         | New                                                                                                           |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Import from `@carbon/ibm-products`                                                                                                                                                                                                                                                                          | Import `CreateFullPage` and `CreateFullPageStep` from your copied files                                       |
| `breadcrumbs`, `breadcrumbsOverflowAriaLabel`, `breadcrumbOverflowTooltipAlign`, `title`, `secondaryTitle`, `backButtonText`, `cancelButtonText`, `nextButtonText`, `submitButtonText`, `modalTitle`, `modalDescription`, `modalDangerButtonText`, `modalSecondaryButtonText`, `onClose`, `onRequestSubmit` | Same names. `onRequestSubmit` now receives `formState`.                                                       |
| `maxVisibleBreadcrumbs`, `noTrailingSlash`                                                                                                                                                                                                                                                                  | Declared in propTypes but not used by the example. Remove them.                                               |
| `initialStep`, `firstFocusElement`, `sideNavAriaLabel`, `onClickInfluencerStep`, `className`, `portalTarget`                                                                                                                                                                                                | Not supported by the example. Ask the user, or edit the copied code.                                          |
| `onRequestSubmit` returning `{ preventClose }`                                                                                                                                                                                                                                                              | Not supported. The example does not close itself; navigate in your handler.                                   |
| Step `introStep`                                                                                                                                                                                                                                                                                            | Not read by `CreateFullPage`. Ask the user.                                                                   |
| Step `includeStep`                                                                                                                                                                                                                                                                                          | The step component ignores it. Render the step conditionally in your JSX instead.                             |
| Step `title`, `subtitle`, `description`, `children`                                                                                                                                                                                                                                                         | Unchanged                                                                                                     |
| Step `hasFieldset`, `fieldsetLegendText`                                                                                                                                                                                                                                                                    | Used by the step. `hasFieldset` is not defaulted, so pass `hasFieldset` explicitly to keep the fieldset.      |
| Step `secondaryLabel`, `disableSubmit`, `invalid`, `onNext`, `onPrevious`                                                                                                                                                                                                                                   | Read by `CreateFullPage` from the step's props. `onNext` may return a promise; a rejection blocks navigation. |

Form state is read from `useStepContext()` in `@carbon/utilities-react`.

## Example

```jsx
// Before
import { CreateFullPage, CreateFullPageStep } from '@carbon/ibm-products';

// After
import { CreateFullPage } from './components/CreateFullPage/CreateFullPage';
import { CreateFullPageStep } from './components/CreateFullPage/CreateFullPageStep';

<CreateFullPage
  title="Create topic"
  breadcrumbs={[{ key: 'home', label: 'Topics', href: '/topics' }]}
  cancelButtonText="Cancel"
  submitButtonText="Create"
  nextButtonText="Next"
  backButtonText="Back"
  modalTitle="Cancel create?"
  modalDangerButtonText="Cancel create"
  modalSecondaryButtonText="Keep editing"
  onRequestSubmit={async (formState) => save(formState)}>
  <CreateFullPageStep title="Topic name" hasFieldset>
    …
  </CreateFullPageStep>
</CreateFullPage>;
```
