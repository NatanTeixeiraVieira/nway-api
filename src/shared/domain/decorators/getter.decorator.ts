/**
 * @Getter Decorator
 *
 * Automatically generates getters/setters for all properties in the `props` object
 * of the decorated class. This eliminates boilerplate code while maintaining encapsulation.
 *
 * Usage:
 * @Getter()
 * class MyClass {
 *   public readonly props: { myProp: string };
 *   // ...
 * }
 */
export function Getter() {
  return <T extends abstract new (...args: any[]) => any>(target: T): T => {
    // Store the original constructor
    const OriginalConstructor = target;

    // Create a new constructor that wraps the original
    const DecoratedConstructor = function (
      this: InstanceType<T>,
      ...args: any[]
    ) {
      // Call the original constructor
      // Use Reflect.construct to properly handle ES6 class constructors
      const instance = Reflect.construct(
        OriginalConstructor,
        args,
        new.target || DecoratedConstructor,
      );
      // Copy all properties from the constructed instance to this
      Object.setPrototypeOf(this, Object.getPrototypeOf(instance));
      Object.getOwnPropertyNames(instance).forEach((name) => {
        if (name !== 'constructor') {
          const descriptor = Object.getOwnPropertyDescriptor(instance, name);
          if (descriptor) {
            Object.defineProperty(this, name, descriptor);
          }
        }
      });
      // Create accessors after construction
      createAccessors.call(this);
    } as unknown as T;

    // Copy prototype to maintain inheritance chain
    DecoratedConstructor.prototype = OriginalConstructor.prototype;
    Object.setPrototypeOf(DecoratedConstructor, OriginalConstructor);

    // Copy static properties
    Object.getOwnPropertyNames(OriginalConstructor).forEach((name) => {
      if (name !== 'prototype' && name !== 'length' && name !== 'name') {
        Object.defineProperty(
          DecoratedConstructor,
          name,
          Object.getOwnPropertyDescriptor(OriginalConstructor, name) ||
            Object.create(null),
        );
      }
    });

    /**
     * Creates accessor methods for all properties in `props`
     *
     * For each property in the `props` object:
     * - Creates a getter that returns the property value
     * - Maintains enumerable/configurable attributes
     */
    function createAccessors(this: InstanceType<T>) {
      const instance = this as any;
      const props = instance.props as Record<string, unknown>;

      if (!props) return;

      Object.keys(props).forEach((key) => {
        let existingDescriptor: PropertyDescriptor | undefined;
        let proto = Object.getPrototypeOf(this);

        while (proto && proto !== Object.prototype) {
          const desc = Object.getOwnPropertyDescriptor(proto, key);
          if (desc) {
            existingDescriptor = desc;
            if (desc.get) return;
            if (desc.set) {
              Object.defineProperty(proto, key, {
                ...desc,
                get(this: any) {
                  return this.props[key];
                },
                enumerable: true,
                configurable: true,
              });
              return;
            }
            break;
          }
          proto = Object.getPrototypeOf(proto);
        }

        if (!existingDescriptor) {
          Object.defineProperty(this, key, {
            get(this: any) {
              return this.props[key];
            },
            enumerable: true,
            configurable: true,
          });
        }
      });
    }

    return DecoratedConstructor;
  };
}
