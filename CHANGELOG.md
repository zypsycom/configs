# Changelog

## [0.4.0](https://github.com/zypsycom/configs/compare/v0.3.0...v0.4.0) (2026-12-21)


### ⚠ BREAKING CHANGES

* **oxlint:** fail the run on warnings and report unused suppressions ([#15](https://github.com/zypsycom/configs/issues/15))
* **oxlint:** lint .mts, .cts, .mjs and .cjs files ([#9](https://github.com/zypsycom/configs/issues/9))

### Features

* **oxfmt:** sort Tailwind classes in cn() and cva() ([#12](https://github.com/zypsycom/configs/issues/12)) ([2de52ca](https://github.com/zypsycom/configs/commit/2de52cad3833c2c5c75de357141f61da64ddd9c1))
* **oxlint:** add the Next.js rules as @zypsy/configs/oxlint/next ([#11](https://github.com/zypsycom/configs/issues/11)) ([44e952b](https://github.com/zypsycom/configs/commit/44e952b68c56325080b702425a91e3e6debfda99))
* **oxlint:** drop the .at() rules ([#14](https://github.com/zypsycom/configs/issues/14)) ([71e46c9](https://github.com/zypsycom/configs/commit/71e46c9a1d85f3bebd0faddcede7432f49d1f153))
* **oxlint:** fail the run on warnings and report unused suppressions ([#15](https://github.com/zypsycom/configs/issues/15)) ([daf1f5c](https://github.com/zypsycom/configs/commit/daf1f5c231dde96cd6f01d44c99aa3e24e3063cc))
* **oxlint:** lint .mts, .cts, .mjs and .cjs files ([#9](https://github.com/zypsycom/configs/issues/9)) ([a485b29](https://github.com/zypsycom/configs/commit/a485b29510b2dc4c1ab056f7ce5110df3fa3d637))
* **tsconfig:** add base.json, node.json and vite.json ([#13](https://github.com/zypsycom/configs/issues/13)) ([d5b27ec](https://github.com/zypsycom/configs/commit/d5b27ec515e90e856e11aba7666d31dfa1d74f31))


### Bug Fixes

* **oxlint:** stop flagging valid function expressions and node:test calls ([#10](https://github.com/zypsycom/configs/issues/10)) ([64abcf4](https://github.com/zypsycom/configs/commit/64abcf4531e625da6f2680c57542a6def2b77ac7))
* stop ignoring docs folders and ignore next-env.d.ts ([#16](https://github.com/zypsycom/configs/issues/16)) ([dfacbfa](https://github.com/zypsycom/configs/commit/dfacbfa2fe498ce8d5d64b731241f4d07d9685b7))

## [0.3.0](https://github.com/zypsycom/configs/compare/v0.2.0...v0.3.0) (2026-11-17)


### ⚠ BREAKING CHANGES

* **oxlint:** enable the React Compiler refs and set-state-in-effect rules ([#6](https://github.com/zypsycom/configs/issues/6))

### Features

* **oxlint:** enable the React Compiler refs and set-state-in-effect rules ([#6](https://github.com/zypsycom/configs/issues/6)) ([c734fa5](https://github.com/zypsycom/configs/commit/c734fa54d103fb3edd2d516d7692e356efd23e1f))

## [0.2.0](https://github.com/zypsycom/configs/compare/v0.1.1...v0.2.0) (2026-11-17)


### ⚠ BREAKING CHANGES

* **oxlint:** apply the house style everywhere and make paths configurable ([#4](https://github.com/zypsycom/configs/issues/4))

### Features

* **oxlint:** apply the house style everywhere and make paths configurable ([#4](https://github.com/zypsycom/configs/issues/4)) ([9de1d91](https://github.com/zypsycom/configs/commit/9de1d91f8867b6616ee121fea6ff50f05dce2aaa))

## [0.1.1](https://github.com/zypsycom/configs/compare/v0.1.0...v0.1.1) (2026-11-10)


### Bug Fixes

* **oxlint:** reject inline type imports that leave a side-effect import ([#1](https://github.com/zypsycom/configs/issues/1)) ([ebaae8f](https://github.com/zypsycom/configs/commit/ebaae8f88da8de57ce6136967fbd5023371564bc))
