import type { OxfmtConfig } from "oxfmt";

const config = {
  printWidth: 80,
  sortPackageJson: false,
  sortTailwindcss: {
    // Class names passed to these are sorted like the ones in `className`
    functions: ["cn", "cva"],
  },
  sortImports: {
    groups: ["builtin", "external", "internal", ["parent", "sibling", "index"]],
    internalPattern: ["@/"],
    newlinesBetween: false,
    ignoreCase: true,
  },
  ignorePatterns: [".claude/worktrees", "next-env.d.ts"],
} satisfies OxfmtConfig;

export default config;
