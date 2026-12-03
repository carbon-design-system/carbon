# CreateModal

Example folder: `CreateModal`. Files and dependencies are in
[inventory.md](inventory.md).

`_story-styles.scss` holds the real `.create-modal*` rules. Import it from the
project's Sass entry (rename it if you like).

## Prop map

| Old                                                                                                                                          | New                                             |
| -------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Import from `@carbon/ibm-products`                                                                                                           | Import `CreateModal` from your copied file      |
| `onRequestClose`, `onRequestSubmit`                                                                                                          | Unchanged                                       |
| `open`, `title`, `subtitle`, `description`, `primaryButtonText`, `secondaryButtonText`, `disableSubmit`, `selectorPrimaryFocus`, `className` | Unchanged.                                      |
| `portalTarget`                                                                                                                               | Removed. Ask the user if they relied on it.     |
| `children`                                                                                                                                   | Unchanged. Render your form fields as children. |

The component forwards a ref to its root `div`.

## Example

```jsx
// Before
import { CreateModal } from '@carbon/ibm-products';

// After
import { CreateModal } from './components/CreateModal/CreateModal';
// props are unchanged
<CreateModal
  open={open}
  title="Create"
  description="Describe the thing."
  primaryButtonText="Create"
  secondaryButtonText="Cancel"
  selectorPrimaryFocus="#name"
  onRequestClose={() => setOpen(false)}
  onRequestSubmit={create}>
  <TextInput id="name" labelText="Name" />
</CreateModal>;
```
