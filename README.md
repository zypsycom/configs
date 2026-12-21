# @zypsy/configs

Zypsy's shared configuration for JavaScript and TypeScript projects: linting with [oxlint](https://oxc.rs/docs/guide/usage/linter), formatting with [oxfmt](https://oxc.rs/docs/guide/usage/formatter) and TypeScript bases, for Next.js and Vite among others.

| Import                              | What                                                    |
| ----------------------------------- | ------------------------------------------------------- |
| `@zypsy/configs/oxlint`             | oxlint config, strict and type-aware                    |
| `@zypsy/configs/oxlint/next`        | the Next.js rules, to extend next to it                 |
| `@zypsy/configs/oxlint-plugin`      | the `zypsy` oxlint plugin, loaded by the oxlint config  |
| `@zypsy/configs/oxfmt`              | oxfmt config: Tailwind class sorting and import sorting |
| `@zypsy/configs/tsconfig/base.json` | `compilerOptions` the others share, without the DOM     |
| `@zypsy/configs/tsconfig/node.json` | `compilerOptions` for code that Node runs               |
| `@zypsy/configs/tsconfig/vite.json` | `compilerOptions` for a Vite project                    |
| `@zypsy/configs/tsconfig/next.json` | `compilerOptions` for a Next.js app                     |

## Requirements

- Node 22.18 or later.
- `oxlint` 1.88 or later and `oxlint-tsgolint` 7 for the oxlint config, `oxfmt` 0.73 or later for the oxfmt config, TypeScript 7 for the tsconfig. They are peer dependencies, so the versions are yours to pin.

## Install

```bash
pnpm add -D @zypsy/configs oxlint oxlint-tsgolint oxfmt
```

## oxlint

`oxlint.config.ts`:

```ts
import zypsy from "@zypsy/configs/oxlint";
import { defineConfig } from "oxlint";

export default defineConfig({
  extends: [zypsy],
  ignorePatterns: [...zypsy.ignorePatterns],
});
```

Add what is specific to your project after `extends`, for example:

```ts
export default defineConfig({
  extends: [zypsy],
  ignorePatterns: [...zypsy.ignorePatterns, "src/generated/**"],
  settings: { react: { version: "19.3.0" } },
  overrides: [{ files: ["src/env.js"], env: { node: true } }],
});
```

oxlint does not inherit `ignorePatterns` through `extends`, so spread the shared ones as above, even when you have none of your own to add. They cover `dist`, `out`, `coverage`, `.next`, `next-env.d.ts`, `storybook-static` and `.claude/worktrees`. Without them oxlint still skips what `.gitignore` lists, and lints the rest. If you build the config with `createConfig`, keep its result in a variable and spread `ignorePatterns` from it.

Leave `plugins` out of your config. oxlint enables its default plugins, TypeScript among them, only when you don't list any. With a list that lacks `typescript`, your own `typescript/*` overrides do nothing and oxlint does not warn about it, not even about an `"off"`. When you need another plugin, name it in the override that uses it:

```ts
overrides: [
  {
    files: ["**/*.test.ts"],
    plugins: ["jest"],
    rules: { "jest/no-focused-tests": "error" },
  },
],
```

If you do list `plugins` at the top level, add `"typescript"` to it.

What the config does:

- **Type-aware.** The typescript-eslint `strict-type-checked` and `stylistic-type-checked` rules run through `oxlint-tsgolint`: floating promises, unsafe `any`, unnecessary assertions, deprecated APIs. `test`, `it`, `describe` and `suite` from `node:test` need no `await` or `void`: the runner waits for them.
- **React and the React Compiler rules**: rules of hooks, exhaustive dependencies, purity, immutability. `settings.react.version` is set to `19.3.0`; set yours if it differs.
- **Imports**: no cycles, no duplicate imports, no `import { type A }` that leaves a side-effect import behind (write `import type { A }`), no default exports (except in Next.js `app` directories, stories and config files), no file extensions.
- **House style** in every JavaScript and TypeScript file, `.mjs`, `.cjs`, `.mts` and `.cts` included:
  - Arrow functions only, no `function` declarations or expressions. What an arrow function cannot replace stays allowed: class methods, getters and setters, generator expressions (`const ids = function* () {}`), and function expressions that use `this`, `super`, `arguments` or `new.target`.
  - No explicit return types on arrow functions: inference is enough.
  - No variable or parameter named `e`: write `event` or `error`.
- **Warnings fail the run**, like errors, so CI blocks on them without `--deny-warnings`. The severity only tells them apart in the editor.
- **Unused suppressions** are reported as warnings: an `oxlint-disable` comment that no longer hides anything can go.
- **Monorepos**: the globs for Next.js `app` directories, config files, stories and `scripts` match at any depth, so one `oxlint.config.ts` at the root covers all packages, and so does one per package.
- Rules still in oxlint's nursery stay off until they are stable: `no-unnecessary-condition`, `prefer-optional-chain`, `import/export`, `no-undef`, `react/require-render-return`.

### Paths

Every rule set is scoped by globs that work in a single app and in a monorepo. To use your own paths, build the config with `createConfig`. Each key of `files` you pass replaces that key's default globs, so spread `defaultFiles` to add to them:

```ts
import { createConfig, defaultFiles } from "@zypsy/configs/oxlint";
import { defineConfig } from "oxlint";

export default defineConfig({
  extends: [
    createConfig({
      files: {
        // Default exports also in Remix routes.
        defaultExports: [...defaultFiles.defaultExports, "**/routes/**/*.tsx"],
      },
    }),
  ],
});
```

The keys:

- `allJsTs`: the house style and the import rules (cycles, duplicates, default exports). Defaults to every `.js`, `.jsx`, `.mjs`, `.cjs`, `.ts`, `.tsx`, `.mts` and `.cts` file.
- `allTs`: the TypeScript rules, type-aware ones included. Defaults to every `.ts`, `.tsx`, `.mts` and `.cts` file.
- `defaultExports`: where `export default` is allowed. Defaults to Next.js `app` directories, stories, Storybook and every `*.config.*` file (Next.js, PostCSS, Vitest, Playwright, oxlint and the like).
- `node`: files that get Node globals and may import with file extensions, which Node's ES modules need. Defaults to `.js`, `.cjs`, `.mjs`, `.cts` and `.mts` files at the root, `*.config.*` files with those extensions and `scripts` directories.

### Next.js

The Next.js rules (`nextjs/*`: no `<img>`, no synchronous scripts, no async client components and the like) are a config of their own. Extend it next to the base one:

```ts
import zypsy from "@zypsy/configs/oxlint";
import next from "@zypsy/configs/oxlint/next";
import { defineConfig } from "oxlint";

export default defineConfig({
  extends: [zypsy, next],
  ignorePatterns: [...zypsy.ignorePatterns],
});
```

## oxlint plugin

oxlint has no native `no-restricted-syntax`, so the `zypsy` plugin provides it as `zypsy/restricted-syntax`, over oxlint's selector engine. The oxlint config already loads the plugin and uses it for the house style above. Rule options replace the shared ones rather than merge, so to ban more syntax, spread the shared selectors, exported as `restrictedSyntax`, in an override for the same files:

```ts
import zypsy, { restrictedSyntax } from "@zypsy/configs/oxlint";
import { defineConfig } from "oxlint";

export default defineConfig({
  extends: [zypsy],
  overrides: [
    {
      files: ["**/*.{ts,tsx}"],
      rules: {
        "zypsy/restricted-syntax": [
          "error",
          ...restrictedSyntax,
          {
            selector: "TSEnumDeclaration",
            message: "Use a union of string literals.",
          },
        ],
      },
    },
  ],
});
```

A disable comment names the rule like any other: `// oxlint-disable-next-line zypsy/restricted-syntax`.

## oxfmt

oxfmt has no `extends`, so spread the shared config in `oxfmt.config.ts`:

```ts
import zypsy from "@zypsy/configs/oxfmt";
import { defineConfig } from "oxfmt";

export default defineConfig({
  ...zypsy,
  ignorePatterns: [...zypsy.ignorePatterns, "supabase/templates"],
});
```

Point `stylesheet` at the project's Tailwind CSS file. Without it oxfmt does not know the classes your theme adds and puts them first. Spread the shared `sortTailwindcss` to keep its `functions`:

```ts
export default defineConfig({
  ...zypsy,
  sortTailwindcss: {
    ...zypsy.sortTailwindcss,
    stylesheet: "./src/styles/globals.css",
  },
});
```

A project without Tailwind can turn the sorting off with `sortTailwindcss: undefined`.

It formats at 80 columns, sorts Tailwind classes, in `className` and in `cn()` and `cva()` calls, and sorts imports: builtin, external, internal (`@/`), then relative, with no blank lines between groups.

## tsconfig

```json
{
  "extends": "@zypsy/configs/tsconfig/next.json",
  "compilerOptions": { "paths": { "@/*": ["./src/*"] } },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules", ".next"]
}
```

All of them are strict, with `noUncheckedIndexedAccess` and `checkJs`, and only check types (`noEmit`). All but `node.json` are for code that a bundler builds, with `verbatimModuleSyntax`:

- `base.json`: the shared options, with no DOM types and no JSX.
- `next.json`: adds the DOM, JSX and the Next.js plugin.
- `node.json`: resolves modules like Node (`NodeNext`), so `type` in `package.json` decides between ES modules and CommonJS. `verbatimModuleSyntax` is off, because it rejects `import` and `export` in CommonJS; turn it on in an ES module project. To build with `tsc`, set `"noEmit": false` and an `outDir`. Set `types` to `["node"]` if you have `@types/node`.
- `vite.json`: adds the DOM and imports with the `.ts` extension. Set `types` yourself, for example `["node", "vite/client"]`, and `"jsx": "react-jsx"` if you use React.

`noUncheckedIndexedAccess` adds `undefined` to the type of every indexed read, `array[0]` and `record[key]` alike, so an element that may be missing has to be checked. Turn it on in a project that does not extend one of these files too: no lint rule here covers for it.

`paths`, `include` and `exclude` stay in your `tsconfig.json`, because TypeScript resolves them relative to the file that declares them.

## Scripts

```json
{
  "lint": "oxlint",
  "lint:fix": "oxlint --fix",
  "format": "oxfmt",
  "format:check": "oxfmt --check"
}
```

Run oxlint without a path, so it also covers `scripts`, tests and config files. `oxlint src` skips them.

## Contributing

The sources are TypeScript in `src`, built by `vp pack` into `dist`. `pnpm prepush` builds, lints, formats, type-checks and runs the smoke test, which lints a fixture through the built config and checks that the house rules fire.

Pull request titles are [conventional commits](https://www.conventionalcommits.org/), checked in CI, because the squash merge makes the title the commit message: `fix: …` for a patch, `feat: …` for a minor, `feat!: …` (or a `BREAKING CHANGE:` footer) for a breaking change, a minor while the version is below 1.0. `chore:`, `docs:`, `ci:` and the like release nothing.

Releases are automated with [release-please](https://github.com/googleapis/release-please). Every merge to `main` updates a release pull request with the next version and the changelog. Merging it tags `v<version>`, creates the GitHub release and publishes the package to npm with provenance. Don't edit the version or `CHANGELOG.md` by hand.

## License

[MIT](LICENSE)
