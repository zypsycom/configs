import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const fixture = (name: string) =>
  fileURLToPath(new URL(`fixtures/${name}/`, import.meta.url));
const oxlint = fileURLToPath(
  new URL("../node_modules/.bin/oxlint", import.meta.url),
);
const oxfmt = fileURLToPath(
  new URL("../node_modules/.bin/oxfmt", import.meta.url),
);
const tsc = fileURLToPath(new URL("../node_modules/.bin/tsc", import.meta.url));

interface Diagnostic {
  // Missing on an unused disable directive
  code?: string;
  filename: string;
  message: string;
  labels: Array<{ span: { line: number } }>;
}

const lint = (name: string, path = "src") => {
  const result = spawnSync(oxlint, ["-f", "json", path], {
    cwd: fixture(name),
    encoding: "utf8",
  });
  const report = JSON.parse(result.stdout) as { diagnostics: Diagnostic[] };
  return report.diagnostics.map((diagnostic) => ({
    rule: diagnostic.code,
    file: diagnostic.filename,
    message: diagnostic.message,
    line: diagnostic.labels.at(0)?.span.line,
  }));
};

const diagnostics = lint("consumer");

const hasDiagnostic = (
  rule: string,
  line: number,
  message?: string,
  file = "src/violations.ts",
) =>
  diagnostics.some(
    (diagnostic) =>
      diagnostic.file === file &&
      diagnostic.rule === rule &&
      diagnostic.line === line &&
      (message === undefined || diagnostic.message === message),
  );

const restrictedSyntax = [
  { line: 1, message: "Using 'FunctionDeclaration' is not allowed." },
  { line: 4, message: "Use an arrow function." },
  {
    line: 7,
    message:
      "Arrow functions should not have explicit return types, let TypeScript infer them.",
  },
];

for (const { line, message } of restrictedSyntax) {
  void test(`zypsy/restricted-syntax: ${message}`, () => {
    assert.ok(hasDiagnostic("zypsy(restricted-syntax)", line, message));
  });
}

void test("indexed access is left to noUncheckedIndexedAccess", () => {
  assert.ok(
    !diagnostics.some(
      ({ file, line }) =>
        file === "src/violations.ts" &&
        line !== undefined &&
        [9, 10, 11].includes(line),
    ),
  );
});

void test("type predicates keep their explicit return type", () => {
  assert.ok(
    !diagnostics.some(
      (diagnostic) =>
        diagnostic.file === "src/violations.ts" && diagnostic.line === 19,
    ),
  );
});

const functionLines = new Set(
  diagnostics
    .filter(
      ({ file, message }) =>
        file === "src/functions.ts" && message === "Use an arrow function.",
    )
    .map(({ line }) => line),
);

void test("function expressions an arrow can replace are rejected", () => {
  assert.deepEqual(functionLines, new Set([1, 5, 9]));
});

void test("func-style rejects function declarations", () => {
  assert.ok(hasDiagnostic("eslint(func-style)", 1));
});

void test("a variable named `e` is rejected", () => {
  assert.ok(hasDiagnostic("eslint(id-denylist)", 12));
});

void test("type-aware rules run", () => {
  assert.ok(hasDiagnostic("typescript(no-floating-promises)", 17));
});

void test("only node:test's own promises may float", () => {
  assert.deepEqual(
    diagnostics
      .filter(
        ({ file, rule }) =>
          file === "src/runner.ts" &&
          rule === "typescript(no-floating-promises)",
      )
      .map(({ line }) => line),
    [9],
  );
});

void test("only unused suppressions are reported", () => {
  assert.deepEqual(
    diagnostics
      .filter(({ file }) => file === "src/suppressions.ts")
      .map(({ line, message }) => ({ line, message })),
    [
      {
        line: 1,
        message: "Unused oxlint-disable directive (no problems were reported).",
      },
    ],
  );
});

void test("refs are not read during render", () => {
  assert.ok(hasDiagnostic("react(refs)", 5, undefined, "src/compiler.tsx"));
});

void test("state is not set synchronously in an effect", () => {
  assert.ok(
    hasDiagnostic(
      "react(set-state-in-effect)",
      11,
      undefined,
      "src/compiler.tsx",
    ),
  );
});

const sideEffects = "typescript(no-import-type-side-effects)";

void test("an import of inline types only is rejected", () => {
  assert.ok(hasDiagnostic(sideEffects, 1, undefined, "src/imports.ts"));
});

void test("mixed and top-level type imports stay allowed", () => {
  assert.ok(!hasDiagnostic(sideEffects, 2, undefined, "src/imports.ts"));
  assert.ok(!hasDiagnostic(sideEffects, 3, undefined, "src/imports.ts"));
});

void test("a project can add selectors and keep the shared ones", () => {
  const extended = lint("extended");
  const messages = extended.map((diagnostic) => diagnostic.message);
  assert.ok(messages.includes("Use a union of string literals."));
  assert.ok(messages.includes("Using 'FunctionDeclaration' is not allowed."));
});

const ruleAt = (list: ReturnType<typeof lint>, rule: string, file: string) =>
  list.some(
    (diagnostic) => diagnostic.rule === rule && diagnostic.file === file,
  );

void test("one root config covers every package of a monorepo", () => {
  const monorepo = lint("monorepo", "packages");
  assert.ok(
    ruleAt(monorepo, "eslint(func-style)", "packages/web/src/lib/declared.ts"),
  );
  assert.ok(
    !ruleAt(
      monorepo,
      "import(no-default-export)",
      "packages/web/src/app/page.ts",
    ),
  );
  assert.ok(
    ruleAt(
      monorepo,
      "import(no-default-export)",
      "packages/web/src/lib/other.ts",
    ),
  );
});

void test("the house style covers JavaScript too", () => {
  const monorepo = lint("monorepo", "packages");
  assert.ok(
    ruleAt(monorepo, "eslint(func-style)", "packages/web/src/lib/legacy.js"),
  );
});

for (const extension of ["mts", "cts"]) {
  void test(`.${extension} files get the house style and the type-aware rules`, () => {
    const file = `src/module.${extension}`;
    assert.ok(hasDiagnostic("eslint(func-style)", 1, undefined, file));
    assert.ok(hasDiagnostic("zypsy(restricted-syntax)", 1, undefined, file));
    assert.ok(hasDiagnostic("typescript(no-explicit-any)", 1, undefined, file));
    assert.ok(
      hasDiagnostic("typescript(no-floating-promises)", 8, undefined, file),
    );
  });
}

for (const extension of ["mjs", "cjs"]) {
  void test(`.${extension} files get the house style`, () => {
    const file = `src/script.${extension}`;
    assert.ok(hasDiagnostic("eslint(func-style)", 1, undefined, file));
    assert.ok(hasDiagnostic("zypsy(restricted-syntax)", 1, undefined, file));
  });
}

void test("config files export default and import with extensions", () => {
  const monorepo = lint("monorepo", "packages");
  const config = "packages/web/next.config.js";
  assert.ok(!ruleAt(monorepo, "import(no-default-export)", config));
  assert.ok(!ruleAt(monorepo, "import(extensions)", config));
  assert.ok(
    ruleAt(
      monorepo,
      "import(extensions)",
      "packages/web/src/lib/withExtension.ts",
    ),
  );
});

void test("the Next.js rules come only with their own config", () => {
  const rules = new Set(
    lint("next").map(({ file, rule }) => `${file} ${rule}`),
  );
  assert.deepEqual(
    rules,
    new Set([
      "src/image.jsx next(no-img-element)",
      "src/strict.ts typescript(no-explicit-any)",
    ]),
  );
  assert.ok(!diagnostics.some(({ rule }) => rule?.startsWith("next(")));
});

void test("oxfmt sorts Tailwind classes in className, cn and cva", () => {
  const { stdout, stderr } = spawnSync(
    oxfmt,
    ["--stdin-filepath", "classes.tsx"],
    {
      cwd: fileURLToPath(new URL("..", import.meta.url)),
      encoding: "utf8",
      input: [
        `export const a = cn("p-4 flex");`,
        `export const b = cva("p-4 flex");`,
        `export const c = other("p-4 flex");`,
        `export const d = <div className="p-4 flex" />;`,
        "",
      ].join("\n"),
    },
  );
  assert.equal(
    stdout,
    [
      `export const a = cn("flex p-4");`,
      `export const b = cva("flex p-4");`,
      `export const c = other("p-4 flex");`,
      `export const d = <div className="flex p-4" />;`,
      "",
    ].join("\n"),
    stderr,
  );
});

const compilerOptions = (name: string) => {
  const result = spawnSync(tsc, ["--showConfig", "-p", `${name}.json`], {
    cwd: fixture("tsconfig"),
    encoding: "utf8",
  });
  const config = JSON.parse(result.stdout) as {
    compilerOptions: Record<string, unknown>;
  };
  return config.compilerOptions;
};

void test("every tsconfig takes the shared options from base.json", () => {
  for (const name of ["base", "next", "node", "vite"]) {
    const options = compilerOptions(name);
    assert.equal(options.strict, true, name);
    assert.equal(options.noUncheckedIndexedAccess, true, name);
    assert.equal(options.verbatimModuleSyntax, name !== "node", name);
  }
  assert.equal(compilerOptions("next").jsx, "react-jsx");
  assert.equal(compilerOptions("vite").jsx, undefined);
  assert.equal(compilerOptions("node").module, "nodenext");
});

void test("a warning alone fails the run", () => {
  const { status, stdout } = spawnSync(oxlint, ["src"], {
    cwd: fixture("warnings"),
    encoding: "utf8",
  });
  assert.match(stdout, /warning/);
  assert.notEqual(status, 0);
});

void test("next-env.d.ts, which Next.js writes, is ignored", () => {
  assert.ok(!lint("next").some(({ file }) => file.endsWith("next-env.d.ts")));
  const { stdout } = spawnSync(oxfmt, ["--stdin-filepath", "next-env.d.ts"], {
    cwd: fileURLToPath(new URL("..", import.meta.url)),
    encoding: "utf8",
    input: "export type  Generated = 1",
  });
  assert.equal(stdout, "export type  Generated = 1");
});

void test("createConfig replaces the default-export paths", () => {
  const custom = lint("custom");
  const noDefaultExport = "import(no-default-export)";
  assert.ok(!ruleAt(custom, noDefaultExport, "src/routes/route.ts"));
  assert.ok(ruleAt(custom, noDefaultExport, "src/other.ts"));
});
