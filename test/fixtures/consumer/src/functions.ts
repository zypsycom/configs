export const named = function named() {
  return 1;
};
export const object = {
  method() {
    return 1;
  },
};
export const callback = [1].map(function (value) {
  return value;
});
export class AppError extends Error {
  readonly detail: string;
  constructor(detail: string) {
    super("failed");
    this.detail = detail;
  }
  get label() {
    return this.detail.trim();
  }
  static create() {
    return new AppError("created");
  }
}
export const ids = function* () {
  yield 1;
};
export const accessors = {
  get value() {
    return 1;
  },
  set value(next: number) {
    String(next);
  },
};
export const counter = {
  count: 0,
  increment() {
    this.count += 1;
  },
};
export const legacy = function () {
  return arguments.length;
};
export const Legacy = function () {
  return new.target;
};
