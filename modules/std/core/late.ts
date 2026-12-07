export type Disposer = () => void;

type Unwrap<T> = T extends undefined ? never : T;

const UNCONFIGURABLE = ["arguments", "caller", "prototype"] as const;

export function isPromiseLike<T>(value: T | PromiseLike<T>): value is PromiseLike<T> {
  return (
    value !== null &&
    (typeof value === "object" || typeof value === "function") &&
    typeof (value as { then?: unknown }).then === "function"
  );
}

function isClass(value: Function): boolean {
  return /^class[\s{]/.test(Function.prototype.toString.call(value));
}

function forwardGet(value: object, property: PropertyKey): unknown {
  const member = Reflect.get(value, property);

  if (typeof member === "function" && !isClass(member)) {
    return member.bind(value);
  }

  return member;
}

export function lateValue<T>(
  name: string,
  ready: PromiseLike<T>,
  onReady?: (value: T) => void
): () => T {
  let value: T | undefined;
  let failure: unknown;
  let failed = false;

  void Promise.resolve(ready).then(
    (resolved) => {
      value = resolved;
      onReady?.(resolved);
    },
    (reason: unknown) => {
      failure = reason;
      failed = true;
    }
  );

  return () => {
    if (failed) {
      throw failure;
    }

    if (value === undefined) {
      throw new Error(`${name} is not ready yet`);
    }

    return value as Unwrap<T>;
  };
}

export function defineLazyProperty<T extends object, K extends keyof T>(
  target: T,
  key: K,
  get: () => T[K]
): Disposer {
  const descriptor = Object.getOwnPropertyDescriptor(target, key);

  Object.defineProperty(target, key, {
    configurable: true,
    enumerable: descriptor?.enumerable ?? true,
    get
  });

  return () => {
    if (descriptor) {
      Object.defineProperty(target, key, descriptor);
      return;
    }

    Reflect.deleteProperty(target, key);
  };
}

function mirrorOwnProperties(target: object, source: object): void {
  for (const key of Reflect.ownKeys(source)) {
    try {
      const descriptor = Reflect.getOwnPropertyDescriptor(source, key);
      if (!descriptor) {
        continue;
      }

      const mirrored: PropertyDescriptor = {
        configurable: true,
        enumerable: descriptor.enumerable ?? true,
        get: () => Reflect.get(source, key)
      };

      if (descriptor.writable) {
        mirrored.set = (value) => {
          Reflect.set(source, key, value);
        };
      }

      Object.defineProperty(target, key, mirrored);
    } catch {}
  }
}

export function lazyObject<T extends object>(name: string, ready: PromiseLike<T>): T {
  const target = {} as T;
  const read = lateValue(name, ready, (resolved) => {
    mirrorOwnProperties(target, resolved);
  });

  return new Proxy(target, {
    get: (_target, property) => forwardGet(read(), property),
    set: (_target, property, next) => Reflect.set(read(), property, next),
    has: (_target, property) => Reflect.has(read(), property),
    ownKeys: () => Reflect.ownKeys(read()),
    getOwnPropertyDescriptor: (_target, property) => {
      const descriptor = Reflect.getOwnPropertyDescriptor(read(), property);
      return descriptor && { ...descriptor, configurable: true };
    },
    getPrototypeOf: () => Reflect.getPrototypeOf(read())
  }) as T;
}

export function lazyCallable<T extends object>(name: string, ready: PromiseLike<T>): T {
  const read = lateValue(name, ready);
  const target = function () {} as unknown as T;

  return new Proxy(target, {
    get: (_target, property) => {
      if (property === "caller" || property === "arguments") {
        return undefined;
      }

      return forwardGet(read(), property);
    },
    set: (_target, property, next) => Reflect.set(read(), property, next),
    has: (_target, property) => Reflect.has(read(), property),
    apply: (_target, _thisArg, args) =>
      Reflect.apply(read() as unknown as Function, undefined, args),
    construct: (_target, args, newTarget) =>
      Reflect.construct(read() as unknown as Function, args, newTarget),
    ownKeys: () => {
      const keys = Reflect.ownKeys(read());
      for (const key of UNCONFIGURABLE) {
        if (!keys.includes(key)) {
          keys.push(key);
        }
      }
      return keys;
    },
    getOwnPropertyDescriptor: (target, property) => {
      const descriptor = Reflect.getOwnPropertyDescriptor(read(), property);
      if (!descriptor) {
        return Reflect.getOwnPropertyDescriptor(target, property);
      }

      const own = Reflect.getOwnPropertyDescriptor(target, property);
      const configurable = own?.configurable ?? true;
      return { ...descriptor, configurable };
    },
    getPrototypeOf: () => Reflect.getPrototypeOf(read())
  }) as T;
}

export function liveCallable<T extends object>(name: string, read: () => T | undefined): T {
  let value: T | undefined;

  const resolve = (): T => {
    value ??= read();

    if (value === undefined) {
      throw new Error(`${name} is not ready yet`);
    }

    return value;
  };

  const target = function () {} as unknown as T;

  return new Proxy(target, {
    get: (_target, property) => forwardGet(resolve(), property),
    set: (_target, property, next) => Reflect.set(resolve(), property, next),
    has: (_target, property) => Reflect.has(resolve(), property),
    ownKeys: () => Reflect.ownKeys(resolve()),
    getOwnPropertyDescriptor: (target, property) => {
      const descriptor = Reflect.getOwnPropertyDescriptor(resolve(), property);
      if (!descriptor) {
        return Reflect.getOwnPropertyDescriptor(target, property);
      }

      const own = Reflect.getOwnPropertyDescriptor(target, property);
      const configurable = own?.configurable ?? true;
      return { ...descriptor, configurable };
    },
    getPrototypeOf: () => Reflect.getPrototypeOf(resolve()),
    apply: (_target, _thisArg, args) =>
      Reflect.apply(resolve() as unknown as Function, undefined, args),
    construct: (_target, args, newTarget) =>
      Reflect.construct(resolve() as unknown as Function, args, newTarget)
  }) as T;
}

export type ApiSpec<T extends object> = {
  [K in keyof T]: T[K] | PromiseLike<T[K]>;
};

export function createApi<T extends object>(spec: ApiSpec<T>): T {
  const api = {} as T;

  for (const [key, member] of Object.entries(spec) as Array<
    [keyof T, T[keyof T] | PromiseLike<T[keyof T]>]
  >) {
    if (isPromiseLike(member)) {
      const read = lateValue(`std API "${String(key)}"`, member);
      Object.defineProperty(api, key, {
        enumerable: true,
        get: read
      });
      continue;
    }

    api[key] = member;
  }

  return api;
}
