import type { OxlintConfig } from "oxlint";

// The Next.js rules, to extend next to the base config. Apart from it, because Expo apps,
// workers and packages have no use for them.
// Left off, because they are for the Pages Router and reject a valid App Router layout that
// lives outside `app`: no-head-element, no-before-interactive-script-outside-document.
const config = {
  plugins: ["nextjs"],
  categories: {
    correctness: "off",
  },
  rules: {
    "nextjs/google-font-display": "warn",
    "nextjs/google-font-preconnect": "warn",
    "nextjs/inline-script-id": "error",
    "nextjs/next-script-for-ga": "warn",
    "nextjs/no-assign-module-variable": "error",
    "nextjs/no-async-client-component": "warn",
    "nextjs/no-css-tags": "warn",
    "nextjs/no-document-import-in-page": "error",
    "nextjs/no-duplicate-head": "error",
    "nextjs/no-head-import-in-document": "error",
    "nextjs/no-html-link-for-pages": "error",
    "nextjs/no-img-element": "warn",
    "nextjs/no-page-custom-font": "warn",
    "nextjs/no-script-component-in-head": "error",
    "nextjs/no-styled-jsx-in-document": "warn",
    "nextjs/no-sync-scripts": "error",
    "nextjs/no-title-in-document-head": "warn",
    "nextjs/no-typos": "warn",
    "nextjs/no-unwanted-polyfillio": "warn",
  },
} satisfies OxlintConfig;

export default config;
