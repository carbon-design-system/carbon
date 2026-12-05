---
name: migrate-prebuilt-patterns
description:
  Migrates deprecated prebuilt pattern components from @carbon/ibm-products
  (AboutModal, APIKeyModal, CreateTearsheet, CreateFullPage, CreateModal,
  CreateSidePanel, CreateTearsheetNarrow, ExportModal, ImportModal, RemoveModal,
  MultiAddSelect, SingleAddSelect, EmptyStates and its NoData, NotFound,
  Unauthorized, Error, Notifications and NoTags variants) to the copy-in pattern
  examples published in the Carbon repository. Copies the example files into the
  project, rewrites imports, and replaces old props with composed children. Use
  this skill whenever a project shows deprecation warnings for these components,
  imports any of them from @carbon/ibm-products, asks how to replace them, or is
  preparing for Carbon v12, even if the user does not mention patterns or
  copy-in examples.
compatibility:
  Requires network access to github.com to fetch example files. Intended for a
  project that uses @carbon/react (v11 or v12) and @carbon/ibm-products.
---

# Migrate prebuilt patterns

The prebuilt pattern components in `@carbon/ibm-products` are deprecated. Their
replacements are **patterns you own**: reference implementations that live in
the Carbon repository at `packages/react/src/examples/<Pattern>/`. You copy them
into the project and edit them freely. They are not imported from a package.

Run this skill inside the adopter's project, not inside the Carbon repository.
Because the migration rewrites many files, suggest working on a clean git branch
so the user can review the diff.

The project can be on Carbon v11 or v12. In both cases the examples come from
the `main` branch of the Carbon repository, which is the trusted source. The
installed Carbon version does not change where files are fetched from.

## Choose what to migrate

- If the user names a component (for example "migrate `APIKeyModal`"), migrate
  that component.
- Otherwise search the project for imports of the components listed in
  [references/inventory.md](references/inventory.md) from
  `@carbon/ibm-products`. List each one with the files that use it, ask which to
  migrate, and wait. If nothing is found, say so and stop.
- If the component is not in the inventory (for example `EditTearsheet`,
  `EditSidePanel`, `EditFullPage`, `Datagrid`), no pattern exists yet. Say so
  and stop. Do not improvise a replacement.

## Workflow

Do these in order for each component.

1. Read [references/inventory.md](references/inventory.md) to find the example
   folder, the exact files to copy, and extra dependencies.
2. Read the component's own file in `references/` (named in the inventory). It
   has the old-to-new prop map and a before/after.
3. Propose `src/components/<PatternName>/` as the destination, or the project's
   existing components folder if it is elsewhere. Wait for the user to approve
   or give another path before writing any file. Never overwrite existing files;
   if the folder exists, ask.
4. Resolve the current `main` commit once with
   `git ls-remote https://github.com/carbon-design-system/carbon refs/heads/main`
   (the exact ref avoids matching other refs). Fetch every file from that same
   SHA so the copied files stay consistent, for example
   `https://raw.githubusercontent.com/carbon-design-system/carbon/<sha>/packages/react/src/examples/<Folder>/<path>`.
   Copy the files listed in the inventory, including the style files, and keep
   the example's folder layout (`components/`, `styles/`). The files import each
   other with relative paths such as `../index.scss` and `./utils`. The SHA is
   an internal detail, so do not mention it or the `main` branch to the user.
5. Compare the fetched component's exported props interface with the reference's
   prop map. `main` keeps changing, so the reference can lag behind. If a prop
   was added, renamed or removed, trust the fetched file, tell the user what
   differs, and ask before guessing at a mapping. Also check that the
   `@carbon/react` APIs the fetched files import exist in the version the
   project has installed. If one is missing, tell the user instead of rewriting
   it.
6. List the extra dependencies from the inventory that the project does not
   already have (for example `@carbon/utilities-react`, which `CreateTearsheet`
   and `CreateFullPage` need for `StepProvider` and `useStepContext`, and
   `@carbon/utilities`, which the AddSelect patterns need). Ask the user whether
   to install them, or whether they prefer to do it themselves. Install with the
   project's package manager only after they agree. The `latest` npm releases of
   `@carbon/utilities-react` and `@carbon/utilities` provide what the examples
   use.
7. Rewrite each usage: change the import to the copied file, and replace old
   props with the new props and composed children as described in the reference.
8. Run the project's typecheck, lint and, when the project has one, its build or
   Sass compile, since broken `@use` paths only show up there. Fix errors caused
   by the migration. Report any that you cannot fix.
9. Summarize what changed and list manual follow-ups (see below).

## Gotchas

- **Never copy `preview-components/`.** Those files are Storybook demo
  scaffolding, not production code.
- **Styles are easy to miss.** The style file is not always inside
  `components/`. It may be `index.scss`, `styles/_<name>.scss`, or
  `_story-styles.scss`. The inventory names the exact file. Copy it and import
  it from the project's stylesheet or from the component, as described there. Do
  not guess. Copy only what the inventory lists.
- **Demo CSS inside copied styles.** `GenerateAnAPIKey/index.scss` and
  `CreateFullPage/index.scss` also hold Storybook demo rules: a global `body`
  rule, `.example-container`, and `.create-full-page-stories__*` (a fixed,
  `z-index: 9999` viewport). Delete those blocks from the copy. A global `body`
  rule would restyle the whole app.
- **Sass dependencies.** The copied SCSS uses `@carbon/styles/...`, and
  `CreateFullPage` also uses `@carbon/layout/scss/convert`. Confirm these
  resolve in the project (strict package managers such as pnpm may need
  `@carbon/layout` installed directly).
- **Use `@carbon/react` for Tearsheet and PageHeader.** Import `Tearsheet` and
  `PageHeader` from `@carbon/react`, never from `@carbon/ibm-products`. In SCSS,
  use `@carbon/styles/scss/components/Tearsheet` and
  `@carbon/styles/scss/components/page-header` (skip them if the project already
  loads all of `@carbon/styles`). The pattern's reference lists the exact lines.
- **`SidePanel` and `AddSelect`.** Import them from `@carbon/react` when the
  installed version exports them, with styles from
  `@carbon/styles/scss/components/side-panel` and `.../add-select`. If it does
  not, keep importing them from `@carbon/ibm-products`. After copying, search
  the copied files for `ibm-products` and `c4p`, and list each hit. The
  reference for that pattern says what to do.
- **`CreateTearsheet` needs `StepProvider`** from `@carbon/utilities-react`
  around it, and a `setOpen` prop. Form state moves to `useStepContext()`.
- **Props become children.** Old props that drove inner content (labels, inputs,
  messages, loading text) no longer exist. Render that content yourself as
  children. Do not look for a one-to-one prop.
- **Ask when ambiguous.** If an old prop has no clear replacement, ask the user
  instead of dropping it or inventing behavior.

## Manual follow-ups to report

- Props or behavior the migration dropped, and why.
- Any remaining `@carbon/ibm-products` imports or SCSS in the copied files
  (expected only for `SidePanel` and `AddSelect`, when the installed
  `@carbon/react` does not export them).
- Tests or stories that referenced the old component.
- That the copied code is now owned by the project and needs its own review for
  accessibility and design.
