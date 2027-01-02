# 11. DTCG token definition

Date:

## Status

Accepted

## Context

Carbon's design tokens were defined in JavaScript and TypeScript source files.
For example, `@carbon/colors` defined its palette in `src/colors.ts`, and the
JavaScript and Sass variables that consumers use were generated from that
source. A JavaScript file can hold a name and a value, and little else. The
meaning of a token, such as what it is for, what type of value it holds and when
to use it, lived outside the token definition, in documentation or in people's
heads.

The
[Design Tokens Community Group (DTCG) format](https://www.designtokens.org/tr/2025.10/format/)
is a standard JSON format for design tokens. Each token carries `$type`,
`$value` and `$description`, with optional `$deprecated` and `$extensions`
fields for further metadata. A token file can therefore say what a token is,
what kind of value it holds and what it is for, in the same place as the value.

We want the token definitions to carry that context because:

- **AI readability.** Tools and AI assistants that read the token files get the
  type and purpose of each token directly, so they do not have to infer them
  from a name or a bare value.
- **Readability for people.** Developers, designers and other adopters can read
  a token file and understand what each token is for.
- **Tooling.** The format is an open standard that translation tools such as
  Style Dictionary can read.

`@carbon/colors`, `@carbon/themes`, `@carbon/layout` and `@carbon/motion` all
define tokens this way. Each package now keeps its token source in a `tokens/`
folder and generates its Sass and JavaScript output from it:

- `@carbon/colors`: `tokens/colors.tokens.json`
- `@carbon/themes`: one folder per theme (`white`, `g10`, `g90`, `g100`) under
  `tokens/themes/`, with a `theme.tokens.json` and per-component files such as
  `button.tokens.json`. `tokens/themes.resolver.json` combines the palette and
  the themes.
- `@carbon/layout`: `tokens/layout.tokens.json`
- `@carbon/motion`: `tokens/motion.tokens.json` and
  `tokens/surfaces.tokens.json`

## Decision

We will define Carbon's design tokens as files in the DTCG 2025.10 format, and
generate every Sass and JavaScript output from them. The token files are the
only place a token is edited by hand. This applies to `@carbon/colors`,
`@carbon/themes`, `@carbon/layout` and `@carbon/motion`.

**File layout.** Each package keeps its token files in a `tokens/` folder, named
`*.tokens.json`. Colors and layout each have one file, and motion has two
(`motion.tokens.json` and `surfaces.tokens.json`). Themes have one folder per
theme (`white`, `g10`, `g90`, `g100`), each with a `theme.tokens.json` for the
theme tokens and one file per component, such as `button.tokens.json`. A theme
file holds the values for that theme only. The `next/` folder in
`@carbon/themes` holds the v12 `light` and `dark` themes, each with only a
`theme.tokens.json`.

**Token definition.** Every token has a `$type`, a `$value` and a `$description`
that says what the token is for. A token may also have a `$deprecated` flag. A
token that refers to another token uses the DTCG alias syntax, so theme tokens
point at the palette in `@carbon/colors` (for example `{gray.80}`) and do not
repeat its values. Carbon-specific metadata, such as the group a theme token is
listed under, goes in `$extensions` under the `com.ibm.carbon` key. Extensions
must not be needed to read a token's value.
[ADR 0010](0010-represent-viewport-relative-tokens-as-numbers.md) records the
one exception.

**Conformance.** Each package has a test that checks every token file against
five rules, from the shared helper in `@carbon/test-utils`:

- the file validates against the DTCG 2025.10 JSON schema
- `$schema` points at the 2025.10 format schema
- every leaf is a token with a `$value`, or a `$ref` alias
- no node is both a token and a group
- `$extensions` only uses the `com.ibm.carbon` namespace

New token files are picked up by a glob, so they are checked without changes to
the test. The themes package also checks that its resolver files are valid.

**Resolver.** `@carbon/themes` combines the palette and the themes with a DTCG
resolver file, `tokens/themes.resolver.json`. It has a `palette` set, which is
the `@carbon/colors` token file, and a `theme` modifier with one context per
theme. Resolving it for a theme gives one token tree in which every alias
resolves. The v12 themes have their own resolver file under `tokens/next/`.

**Generated output.** Style Dictionary v5 reads the token files and writes the
Sass variables and maps, the JavaScript modules and the TypeScript declarations
into each package's `scss/generated/` and `js/generated/` folders (and
`index.scss` for colors). Generated files are not edited by hand.

**Compatibility.** The migration was designed to leave consumer output
unchanged. The Sass variables, maps and JavaScript exports that consumers use
keep the same names and values, and the public API snapshot tests guard that.
Consumers do not read the token files, so they need no changes. If a difference
is found, we treat it as a bug and fix it.

The work that is still open for v12, such as the `exports` maps for the token
files, the naming decisions and removing the scaffolding that kept the v11
output identical, is tracked in
[#24153](https://github.com/carbon-design-system/carbon/issues/24153) and is not
decided here.

## Consequences

Each token now says what it is, what type of value it holds and what it is for,
in the same place as its value. People and AI tools can read a token file
directly, without running JavaScript or reading separate documentation. The four
packages share one set of authoring rules, so a contributor who knows one token
file can edit the others. Because the format is an open standard, tools such as
Style Dictionary and DTCG-aware design tools can read the files. The conformance
tests catch structural mistakes, such as a token without a value or an
unsupported `$extensions` namespace, before they are merged, and the themes
tests check that the four themes agree with each other.

This comes with costs:

- **Authoring is more involved than a JavaScript export.** A token needs a type,
  a value and a description. A semi-transparent color has to use JSON Pointer
  references to a palette color and set its own `alpha`. A color that is not in
  the palette is written as a color object with `components` and `hex`.
- **Some values do not fit the format.** DTCG dimensions only allow `px` and
  `rem`, so layout values are written in `rem` and converted by hand. The
  viewport-relative tokens are the exception recorded in
  [ADR 0010](0010-represent-viewport-relative-tokens-as-numbers.md). Any tool
  that reads the files has to understand that extension, or ignore it.
- **A token change touches more than one file.** Each theme has its own file, so
  a theme token is edited in all four themes, and the tests fail if they
  disagree.
- **Generated output has to be rebuilt.** The Sass and JavaScript are generated,
  so contributors run the package build after changing a token and never edit
  the generated files.
- **The build depends on Style Dictionary v5.** All four packages use it, and
  the Carbon-specific formats and transforms are ours to maintain. A bug or
  breaking change in Style Dictionary affects token generation across the
  foundational packages, so upgrades need testing.
