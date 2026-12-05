# CreateTearsheet (prebuilt) → CreateTearsheet (pattern)

Example folder: `CreateTearsheet`. Files and dependencies are in
[inventory.md](inventory.md).

Import `styles/_create-tearsheet.scss` from the project's Sass entry.

`Tearsheet` comes from `@carbon/react`, so the pattern needs no
`@carbon/ibm-products` dependency:

- In `CreateTearsheet.tsx`, use `import { Tearsheet } from '@carbon/react'`
  (merge it into the existing `@carbon/react` import).
- In `styles/_create-tearsheet.scss`, use
  `@use '@carbon/styles/scss/components/Tearsheet'`, and do not include an
  `EmptyStates` `@use`. Skip the Tearsheet `@use` if the project already loads
  all of `@carbon/styles`.

## What changes

| Old                                                                                     | New                                                                                                              |
| --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Import from `@carbon/ibm-products`                                                      | Import `CreateTearsheet` and `CreateTearsheetStep` from your copied files                                        |
| No wrapper                                                                              | Wrap in `<StepProvider>` from `@carbon/utilities-react`                                                          |
| Closing handled internally                                                              | `setOpen` prop. Called with `false` after a successful submit or cancel.                                         |
| `disableSubmit` on a step                                                               | `handleNextDisabledState(formState, currentStep)` on `CreateTearsheet`                                           |
| `onNext` on a step                                                                      | `onNext({ currentStep, totalSteps, formState })` on `CreateTearsheet`. Return a truthy value to stop navigation. |
| Form state in your own state                                                            | `formState` and `setFormState` from `useStepContext()`                                                           |
| `introStep` on a step                                                                   | `hideSteps` on the step                                                                                          |
| `slug`                                                                                  | `decorator`                                                                                                      |
| `onRequestSubmit` that closes the tearsheet                                             | Return nothing to close. Return a truthy value to keep it open.                                                  |
| `className`, `experimentalSecondarySubmitText`, `firstFocusElement`, `verticalPosition` | Removed. Ask the user how to replace them.                                                                       |
| Step: `onPrevious`, `experimentalSecondarySubmit`, `secondaryButtonDisabled`            | Removed. Ask the user.                                                                                           |

Unchanged: `open`, `onClose`, `title`, `label`, `description`, `hasError`,
`initialStep`, `influencerWidth`, `selectorPrimaryFocus`, `backButtonText`,
`cancelButtonText`, `nextButtonText`, `submitButtonText`, and on steps `title`,
`subtitle`, `description`, `secondaryLabel`, `fieldsetLegendText`,
`includeStep`, `invalid`, `onMount`.

`includeStep` was already the step prop name in the old component. Nothing to
rename. `shouldIncludeStep` was an internal name; if the project passes it,
change it to `includeStep`.

New: `progressIndicator` (`'vertical'` or `'horizontal'`), `influencer` render
prop, `variant` (`'wide'` or `'narrow'`), `headerActions`, `launcherButtonRef`,
`hasCloseIcon`, `closeIconDescription`, `steps`, `handleBackDisabledState`. On
steps: `label`, `hasFieldset`, `primaryFocusElement`.

The new step still declares `disableSubmit`, but `CreateTearsheet` does not read
it. Use `handleNextDisabledState`, or `invalid` for an error state on a step.

## Example

```jsx
// Before
<CreateTearsheet open={open} onClose={() => setOpen(false)} title="Create topic">
  <CreateTearsheetStep title="Topic name" disableSubmit={!topicName}>
    <TextInput id="topic" value={topicName} onChange={…} />
  </CreateTearsheetStep>
</CreateTearsheet>

// After
const TopicTearsheet = () => {
  const { formState, setFormState } = useStepContext();
  return (
    <CreateTearsheet
      open={open}
      setOpen={setOpen}
      onClose={() => setOpen(false)}
      title="Create topic"
      handleNextDisabledState={(state, step) => step === 1 && !state?.topicName}
    >
      <CreateTearsheetStep title="Topic name">
        <TextInput
          id="topic"
          labelText="Topic name"
          value={formState?.topicName || ''}
          onChange={(e) =>
            setFormState((prev) => ({ ...prev, topicName: e.target.value }))
          }
        />
      </CreateTearsheetStep>
    </CreateTearsheet>
  );
};

<StepProvider>
  <TopicTearsheet />
</StepProvider>
```

`useStepContext()` must run inside `StepProvider`, so put it in a component
rendered below the provider (here `TopicTearsheet`). `CreateTearsheet` reads
`title`, `label`, `includeStep`, `hideSteps`, `invalid` and `secondaryLabel`
from the props of its **direct children**. Keep `CreateTearsheetStep` elements
as direct children. If a step is wrapped in your own component, put those props
on the wrapper element too, or the progress indicator shows "Step N".
