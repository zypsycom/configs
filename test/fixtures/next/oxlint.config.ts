import { defineConfig } from "oxlint";
import zypsy from "../../../dist/oxlint/index.js";
import next from "../../../dist/oxlint/next.js";

export default defineConfig({
  extends: [zypsy, next],
  ignorePatterns: [...zypsy.ignorePatterns],
  overrides: [
    {
      files: ["src/loose.ts"],
      rules: { "typescript/no-explicit-any": "off" },
    },
  ],
});
