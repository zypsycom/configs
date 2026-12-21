import { fileURLToPath } from "node:url";
import type { OxlintConfig } from "oxlint";
import type { RestrictedSyntaxOption } from "./plugin.js";

// The house style, for `zypsy/restricted-syntax`. Exported so a project
// that adds its own selectors can keep these: options replace, they do not merge.
export const restrictedSyntax: RestrictedSyntaxOption[] = [
  {
    // Only what an arrow function can replace: class members, accessors, generators and
    // functions with their own `this`, `super`, `arguments` or `new.target` stay allowed
    selector:
      "FunctionExpression[generator=false]:not(MethodDefinition > FunctionExpression):not(Property[kind=/^(get|set)$/] > FunctionExpression):not(:has(ThisExpression, Super, Identifier[name='arguments'], MetaProperty[meta.name='new']))",
    message: "Use an arrow function.",
  },
  "FunctionDeclaration",
  {
    // Type predicates can't be inferred from every guard, so they stay allowed
    selector:
      "ArrowFunctionExpression[returnType]:not([returnType.typeAnnotation.type='TSTypePredicate'])",
    message:
      "Arrow functions should not have explicit return types, let TypeScript infer them.",
  },
  {
    selector:
      "MemberExpression[computed=true]:not(MemberExpression:has(MemberExpression > Identifier[name='files'])) > Literal[value=0]",
    message: "Use .at(0) instead of [0] for array access",
  },
  {
    selector:
      "MemberExpression[computed=true] > BinaryExpression[operator='-'] > MemberExpression[property.name='length']",
    message:
      "Use .at(-1) instead of [array.length - 1] for accessing the last element",
  },
];

// Where the path-based overrides apply. The globs match at any depth (except root scripts
// in `node`), so one config at the root of a monorepo covers all packages, and so does one
// config per package.
export const defaultFiles = {
  // The house style and the import rules: cycles, duplicates, default exports.
  allJsTs: ["**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}"],
  // TypeScript rules, type-aware ones included.
  allTs: ["**/*.{ts,tsx,mts,cts}"],
  // Node globals: root scripts, config files and `scripts` directories.
  node: [
    "*.{js,cjs,mjs,cts,mts}",
    "**/*.config.{js,cjs,mjs,cts,mts}",
    "**/scripts/**",
  ],
  // Default exports allowed: config files, stories and Next.js `app` directories.
  defaultExports: [
    "**/*.config.{js,cjs,mjs,ts,cts,mts}",
    "**/*.stories.{ts,tsx}",
    "**/.storybook/**/*.{ts,tsx,mts,cts}",
    "**/app/**/*.{ts,tsx}",
  ],
};

export type ZypsyFiles = { [Key in keyof typeof defaultFiles]: string[] };

export interface ZypsyConfigOptions {
  files?: Partial<ZypsyFiles>;
}

// Left off until they leave oxlint's nursery: no-unnecessary-condition, prefer-optional-chain,
// import/export, no-undef, react/require-render-return.
export const createConfig = ({
  files: customFiles = {},
}: ZypsyConfigOptions = {}) => {
  const files = { ...defaultFiles, ...customFiles };
  return {
    jsPlugins: [fileURLToPath(import.meta.resolve("./plugin.js"))],
    plugins: ["import", "react", "unicorn"],
    categories: {
      correctness: "off",
    },
    options: {
      typeAware: true,
    },
    env: {
      builtin: true,
      es2018: true,
    },
    settings: {
      react: {
        version: "19.3.0",
      },
    },
    ignorePatterns: [
      "dist",
      "docs",
      "out",
      "coverage",
      ".next",
      "storybook-static",
      ".claude/worktrees/**",
    ],
    rules: {
      "constructor-super": "error",
      "for-direction": "error",
      "getter-return": "error",
      "no-async-promise-executor": "error",
      "no-case-declarations": "error",
      "no-class-assign": "error",
      "no-compare-neg-zero": "error",
      "no-cond-assign": "error",
      "no-const-assign": "error",
      "no-constant-binary-expression": "error",
      "no-constant-condition": "error",
      "no-control-regex": "error",
      "no-debugger": "error",
      "no-delete-var": "error",
      "no-dupe-class-members": "error",
      "no-dupe-else-if": "error",
      "no-dupe-keys": "error",
      "no-duplicate-case": "error",
      "no-empty": "error",
      "no-empty-character-class": "error",
      "no-empty-static-block": "error",
      "no-ex-assign": "error",
      "no-extra-boolean-cast": "error",
      "no-fallthrough": "error",
      "no-func-assign": "error",
      "no-global-assign": "error",
      "no-import-assign": "error",
      "no-invalid-regexp": "error",
      "no-irregular-whitespace": "error",
      "no-loss-of-precision": "error",
      "no-misleading-character-class": "error",
      "no-new-native-nonconstructor": "error",
      "no-nonoctal-decimal-escape": "error",
      "no-obj-calls": "error",
      "no-prototype-builtins": "error",
      "no-redeclare": "error",
      "no-regex-spaces": "error",
      "no-self-assign": "error",
      "no-setter-return": "error",
      "no-shadow-restricted-names": "error",
      "no-sparse-arrays": "error",
      "no-this-before-super": "error",
      "no-unreachable": "error",
      "no-unsafe-finally": "error",
      "no-unsafe-negation": "error",
      "no-unsafe-optional-chaining": "error",
      "no-unused-labels": "error",
      "no-unused-private-class-members": "error",
      "no-unused-vars": "error",
      "no-useless-backreference": "error",
      "no-useless-catch": "error",
      "no-useless-escape": "error",
      "no-with": "error",
      "require-yield": "error",
      "use-isnan": "error",
      "valid-typeof": "error",
      "import/namespace": "error",
      "import/default": "error",
      "import/no-named-as-default": "warn",
      "import/no-named-as-default-member": "warn",
      "import/no-duplicates": "warn",
      "react/display-name": "error",
      "react/jsx-key": "error",
      "react/jsx-no-comment-textnodes": "error",
      "react/jsx-no-duplicate-props": "error",
      "react/jsx-no-target-blank": "error",
      "react/jsx-no-undef": "error",
      "react/no-children-prop": "error",
      "react/no-danger-with-children": "error",
      "react/no-direct-mutation-state": "error",
      "react/no-find-dom-node": "error",
      "react/no-is-mounted": "error",
      "react/no-render-return-value": "error",
      "react/no-string-refs": "error",
      "react/no-unknown-property": "error",
      "react/jsx-curly-brace-presence": [
        "warn",
        {
          props: "never",
          children: "never",
          propElementValues: "always",
        },
      ],
      "react/jsx-fragments": ["warn", "syntax"],
      "react/self-closing-comp": [
        "warn",
        {
          component: true,
          html: false,
        },
      ],
      "import/extensions": [
        "error",
        "ignorePackages",
        {
          ts: "never",
          tsx: "never",
          js: "never",
        },
      ],
      "react/rules-of-hooks": "error",
      "react/exhaustive-deps": "warn",
      "react/static-components": "error",
      "react/use-memo": "error",
      "react/void-use-memo": "error",
      "react/preserve-manual-memoization": "error",
      "react/incompatible-library": "warn",
      "react/immutability": "error",
      "react/globals": "error",
      "react/refs": "error",
      "react/set-state-in-effect": "error",
      "react/error-boundaries": "error",
      "react/purity": "error",
      "react/set-state-in-render": "error",
      "react/unsupported-syntax": "warn",
    },
    overrides: [
      {
        files: files.allJsTs,
        rules: {
          "zypsy/restricted-syntax": ["error", ...restrictedSyntax],
          "func-style": ["error", "expression"],
          "id-denylist": ["error", "e"],
          "import/no-empty-named-blocks": "error",
          "import/no-mutable-exports": "error",
          "import/no-cycle": "error",
          "import/newline-after-import": "warn",
          "import/no-anonymous-default-export": "warn",
          "import/no-default-export": "error",
          "import/no-duplicates": [
            "error",
            {
              preferInline: true,
            },
          ],
          "import/namespace": ["off"],
        },
      },
      {
        files: files.node,
        env: {
          node: true,
        },
        rules: {
          // Node's ES modules resolve relative imports only with their extension
          "import/extensions": "off",
        },
      },
      {
        files: files.allTs,
        rules: {
          "constructor-super": "off",
          "getter-return": "off",
          "no-class-assign": "off",
          "no-const-assign": "off",
          "no-dupe-class-members": "off",
          "no-dupe-keys": "off",
          "no-func-assign": "off",
          "no-import-assign": "off",
          "no-new-native-nonconstructor": "off",
          "no-obj-calls": "off",
          "no-redeclare": "off",
          "no-setter-return": "off",
          "no-this-before-super": "off",
          "no-unreachable": "off",
          "no-unsafe-negation": "off",
          "no-var": "error",
          "no-with": "off",
          "prefer-const": "error",
          "prefer-rest-params": "error",
          "prefer-spread": "error",
          "no-array-constructor": "error",
          "no-implied-eval": "off",
          "no-unused-expressions": "error",
          "no-useless-constructor": "error",
          "no-throw-literal": "off",
          "prefer-promise-reject-errors": "off",
          "require-await": "off",
          "typescript/await-thenable": "error",
          "typescript/ban-ts-comment": [
            "error",
            {
              minimumDescriptionLength: 10,
            },
          ],
          "typescript/no-array-delete": "error",
          "typescript/no-base-to-string": "error",
          "typescript/no-confusing-void-expression": [
            "error",
            {
              ignoreArrowShorthand: true,
            },
          ],
          "typescript/no-deprecated": "error",
          "typescript/no-duplicate-enum-values": "error",
          "typescript/no-duplicate-type-constituents": "error",
          "typescript/no-dynamic-delete": "error",
          "typescript/no-empty-object-type": [
            "error",
            {
              allowInterfaces: "with-single-extends",
            },
          ],
          "typescript/no-explicit-any": "error",
          "typescript/no-extra-non-null-assertion": "error",
          "typescript/no-extraneous-class": "error",
          "typescript/no-floating-promises": [
            "error",
            {
              // The Node test runner waits for these by itself
              allowForKnownSafeCalls: [
                {
                  from: "package",
                  package: "node:test",
                  name: ["test", "it", "describe", "suite"],
                },
              ],
            },
          ],
          "typescript/no-for-in-array": "error",
          "typescript/no-implied-eval": "error",
          "typescript/no-invalid-void-type": "error",
          "typescript/no-meaningless-void-operator": "error",
          "typescript/no-misused-new": "error",
          "typescript/no-misused-promises": [
            "error",
            {
              checksVoidReturn: {
                attributes: false,
              },
            },
          ],
          "typescript/no-misused-spread": "error",
          "typescript/no-mixed-enums": "error",
          "typescript/no-namespace": "error",
          "typescript/no-non-null-asserted-nullish-coalescing": "error",
          "typescript/no-non-null-asserted-optional-chain": "error",
          "typescript/no-non-null-assertion": "error",
          "typescript/no-redundant-type-constituents": "error",
          "typescript/no-require-imports": "error",
          "typescript/no-this-alias": "error",
          "typescript/no-unnecessary-boolean-literal-compare": "error",
          "typescript/no-unnecessary-template-expression": "error",
          "typescript/no-unnecessary-type-arguments": "error",
          "typescript/no-unnecessary-type-assertion": "error",
          "typescript/no-unnecessary-type-constraint": "error",
          "typescript/no-unnecessary-type-conversion": "error",
          "typescript/no-unnecessary-type-parameters": "error",
          "typescript/no-unsafe-argument": "error",
          "typescript/no-unsafe-assignment": "error",
          "typescript/no-unsafe-call": "error",
          "typescript/no-unsafe-declaration-merging": "error",
          "typescript/no-unsafe-enum-comparison": "error",
          "typescript/no-unsafe-function-type": "error",
          "typescript/no-unsafe-member-access": "error",
          "typescript/no-unsafe-return": "error",
          "typescript/no-unsafe-unary-minus": "error",
          "typescript/no-useless-default-assignment": "error",
          "typescript/no-wrapper-object-types": "error",
          "typescript/only-throw-error": "off",
          "typescript/prefer-as-const": "error",
          "typescript/prefer-literal-enum-member": "error",
          "typescript/prefer-namespace-keyword": "error",
          "typescript/prefer-promise-reject-errors": "error",
          "typescript/prefer-reduce-type-parameter": "error",
          "typescript/prefer-return-this-type": "error",
          "typescript/related-getter-setter-pairs": "error",
          "typescript/require-await": "error",
          "typescript/restrict-plus-operands": [
            "error",
            {
              allowAny: false,
              allowBoolean: false,
              allowNullish: false,
              allowNumberAndString: false,
              allowRegExp: false,
            },
          ],
          "typescript/restrict-template-expressions": [
            "error",
            {
              allowNumber: true,
              allowBoolean: true,
            },
          ],
          "typescript/return-await": ["error", "in-try-catch"],
          "typescript/triple-slash-reference": "error",
          "typescript/unbound-method": "error",
          "typescript/unified-signatures": "error",
          "typescript/use-unknown-in-catch-callback-variable": "error",
          "no-empty-function": "error",
          "typescript/adjacent-overload-signatures": "error",
          "typescript/array-type": [
            "warn",
            {
              default: "array-simple",
              readonly: "array-simple",
            },
          ],
          "typescript/ban-tslint-comment": "error",
          "typescript/class-literal-property-style": "error",
          "typescript/consistent-generic-constructors": "error",
          "typescript/consistent-indexed-object-style": "error",
          "typescript/consistent-type-assertions": "error",
          "typescript/consistent-type-definitions": "error",
          "typescript/dot-notation": "error",
          "typescript/no-confusing-non-null-assertion": "error",
          "typescript/no-inferrable-types": "error",
          "typescript/non-nullable-type-assertion-style": "error",
          "typescript/prefer-find": "error",
          "typescript/prefer-for-of": "error",
          "typescript/prefer-function-type": "error",
          "typescript/prefer-includes": "error",
          "typescript/prefer-nullish-coalescing": "error",
          "typescript/prefer-regexp-exec": "error",
          "typescript/prefer-string-starts-ends-with": "error",
          "no-unused-vars": [
            "error",
            {
              argsIgnorePattern: "^_",
              varsIgnorePattern: "^_",
            },
          ],
          "no-restricted-imports": [
            "error",
            {
              name: "react",
              importNames: ["default"],
              message:
                "Import specific types directly: import { ReactNode } from 'react'",
            },
          ],
          "typescript/consistent-type-imports": [
            "warn",
            {
              prefer: "type-imports",
              fixStyle: "inline-type-imports",
              disallowTypeAnnotations: false,
            },
          ],
          "typescript/no-import-type-side-effects": "error",
          "typescript/no-empty-interface": "off",
        },
        plugins: ["typescript"],
        env: {
          es2020: true,
          browser: true,
        },
      },
      {
        files: files.defaultExports,
        rules: {
          "import/no-default-export": "off",
        },
      },
    ],
  } satisfies OxlintConfig;
};

export default createConfig();
