import { describe, it, suite, test } from "node:test";

const load = async () => {
  await Promise.resolve();
};

describe("group", () => {
  it("runs", () => {
    load();
  });
});
suite("suite", () => {
  String(1);
});
test("test", () => {
  String(1);
});
