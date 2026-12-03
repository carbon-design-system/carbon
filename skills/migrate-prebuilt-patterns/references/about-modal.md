# AboutModal

Example folder: `AboutModal`. Files and dependencies are in
[inventory.md](inventory.md).

Copy `components/AboutModal.tsx` and `_about-modal.scss`. Import
`_about-modal.scss` from the project's Sass entry; the component does not import
it. The footer classes `about-modal__footer-label` and `about-modal__tech-logo`
are in that file, so use them for "Powered by" content in `additionalInfo`.

`AboutModal` is a copy-in example, not an export of `@carbon/react`, so you copy
it into the project. The copied component has no `@carbon/ibm-products`
dependency.

## Prop map

| Old                                                                                                                                            | New                                                     |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Import from `@carbon/ibm-products`                                                                                                             | Import `AboutModal` from your copied file               |
| `additionalInfo`, `closeIconDescription`, `content`, `copyrightText`, `links`, `logo`, `modalAriaLabel`, `onClose`, `open`, `title`, `version` | Unchanged                                               |
| `className`                                                                                                                                    | Removed. The root class is fixed. Edit the copied file. |
| `portalTarget`                                                                                                                                 | Removed. Ask the user if they relied on it.             |

`links` is an array of elements (for example `<Link>`), each rendered inside a
fragment keyed by index. The title class `about-modal__title-emphasis` makes a
bold word inside `title`.

## Example

```jsx
// Before
import { AboutModal } from '@carbon/ibm-products';

// After
import { AboutModal } from './components/AboutModal/AboutModal';
// props are unchanged
<AboutModal
  open={open}
  onClose={() => setOpen(false)}
  logo={<img src={logo} alt="Product logo" />}
  title="IBM Product name"
  version="Version 1.0.0"
  copyrightText="Copyright © IBM Corp. 2026"
  closeIconDescription="Close"
/>;
```
