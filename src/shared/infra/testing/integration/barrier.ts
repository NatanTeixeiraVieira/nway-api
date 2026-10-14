/**
 * Resolves only once `parties` callers have reached it, then lets everyone
 * (including later callers) straight through. Used to force the interleaving
 * a race needs - every competitor finishes its read before any of them
 * writes - instead of hoping the event loop happens to schedule it.
 */
export function createBarrier(parties: number): () => Promise<void> {
  let arrived = 0;
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });

  return async () => {
    arrived += 1;
    if (arrived >= parties) release();
    await gate;
  };
}

/**
 * Wraps a real object so that the named async methods wait on the barrier
 * after they return. Everything else is forwarded untouched.
 */
export function pauseAfter<T extends object>(
  target: T,
  methods: (keyof T)[],
  barrier: () => Promise<void>,
): T {
  return new Proxy(target, {
    get(object, property, receiver) {
      const value: unknown = Reflect.get(object, property, receiver);

      if (typeof value !== 'function') return value;

      const method = value as (...args: unknown[]) => unknown;

      if (!methods.includes(property as keyof T)) {
        return method.bind(object);
      }

      return async (...args: unknown[]) => {
        const result = await method.apply(object, args);
        await barrier();
        return result;
      };
    },
  });
}

export type Deferred = {
  promise: Promise<void>;
  resolve: () => void;
};

export function createDeferred(): Deferred {
  let resolve!: () => void;
  const promise = new Promise<void>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}
