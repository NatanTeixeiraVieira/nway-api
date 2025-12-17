import { Getter } from '@/shared/domain/decorators/getter.decorator';

interface StubClass {
  foo: string;
  num: number;
}

@Getter()
class StubClass {
  props = { id: { value: '123' }, foo: 'bar', num: 42 };

  get id() {
    return this.props.id.value;
  }

  constructor() {}
}

interface StubClassWithConstructorParams {
  name: string;
  age: number;
}

@Getter()
class StubClassWithConstructorParams {
  props: { name: string; age: number };

  constructor(name: string, age: number) {
    this.props = { name, age };
  }
}

@Getter()
class StubClassWithEmptyProps {
  props = {};

  constructor() {}
}

@Getter()
class StubClassWithNullProps {
  props: Record<string, unknown> | null = null;

  constructor() {}
}

interface StubClassWithComplexProps {
  string: string;
  number: number;
  boolean: boolean;
  nullValue: null;
  undefinedValue: undefined;
  array: number[];
  object: { nested: string };
}

@Getter()
class StubClassWithComplexProps {
  props = {
    string: 'test',
    number: 42,
    boolean: true,
    nullValue: null,
    undefinedValue: undefined,
    array: [1, 2, 3],
    object: { nested: 'value' },
  };

  constructor() {}
}

interface StubClassWithStaticMethod {
  value: string;
}

@Getter()
class StubClassWithStaticMethod {
  static staticMethod() {
    return 'static';
  }

  props = { value: 'test' };

  constructor() {}
}

class StubInheritanceClass extends StubClass {
  additionalMethod() {
    return 'inherited';
  }
}

describe('@Getter decorator unit tests', () => {
  describe('Basic functionality', () => {
    it('should create public getters for props without override existing', () => {
      const instance = new StubClass();
      expect(instance.id).toBe('123');
      expect(instance.foo).toBe('bar');
      expect(instance.num).toBe(42);
    });

    it('should keep properties enumerable', () => {
      const instance = new StubClass();
      expect(Object.keys(instance)).toContain('foo');
      expect(Object.keys(instance)).toContain('num');
    });

    it('should make properties configurable', () => {
      const instance = new StubClass();
      const descriptor = Object.getOwnPropertyDescriptor(instance, 'foo');
      expect(descriptor?.configurable).toBe(true);
    });
  });

  describe('Constructor with parameters', () => {
    it('should work with classes that have constructor parameters', () => {
      const instance = new StubClassWithConstructorParams('John', 30);
      expect(instance.name).toBe('John');
      expect(instance.age).toBe(30);
    });
  });

  describe('Edge cases', () => {
    it('should handle empty props object', () => {
      const instance = new StubClassWithEmptyProps();
      expect(instance.props).toEqual({});
      expect(
        Object.keys(instance).filter((key) => key !== 'props'),
      ).toHaveLength(0);
    });

    it('should handle null props gracefully', () => {
      const instance = new StubClassWithNullProps();
      expect(instance.props).toBeNull();
      expect(() => new StubClassWithNullProps()).not.toThrow();
    });

    it('should handle props with undefined value', () => {
      const instance = new StubClassWithComplexProps();
      expect(instance.undefinedValue).toBeUndefined();
    });
  });

  describe('Complex property types', () => {
    it('should create getters for different property types', () => {
      const instance = new StubClassWithComplexProps();

      expect(instance.string).toBe('test');
      expect(instance.number).toBe(42);
      expect(instance.boolean).toBe(true);
      expect(instance.nullValue).toBeNull();
      expect(instance.undefinedValue).toBeUndefined();
      expect(instance.array).toEqual([1, 2, 3]);
      expect(instance.object).toEqual({ nested: 'value' });
    });

    it('should make all complex properties enumerable', () => {
      const instance = new StubClassWithComplexProps();
      const keys = Object.keys(instance);

      expect(keys).toContain('string');
      expect(keys).toContain('number');
      expect(keys).toContain('boolean');
      expect(keys).toContain('nullValue');
      expect(keys).toContain('undefinedValue');
      expect(keys).toContain('array');
      expect(keys).toContain('object');
    });
  });

  describe('Inheritance', () => {
    it('should work with class inheritance', () => {
      const instance = new StubInheritanceClass();
      expect(instance.foo).toBe('bar');
      expect(instance.num).toBe(42);
      expect(instance.additionalMethod()).toBe('inherited');
    });

    it('should maintain prototype chain in inheritance', () => {
      const instance = new StubInheritanceClass();
      expect(instance instanceof StubClass).toBe(true);
      expect(instance instanceof StubInheritanceClass).toBe(true);
    });
  });

  describe('Static properties', () => {
    it('should preserve static methods', () => {
      expect(StubClassWithStaticMethod.staticMethod).toBeDefined();
      expect(StubClassWithStaticMethod.staticMethod()).toBe('static');
    });

    it('should work with instance after preserving static methods', () => {
      const instance = new StubClassWithStaticMethod();
      expect(instance.value).toBe('test');
    });
  });

  describe('Property descriptors', () => {
    it('should create getters with correct descriptors', () => {
      const instance = new StubClass();
      const fooDescriptor = Object.getOwnPropertyDescriptor(instance, 'foo');

      expect(fooDescriptor).toBeDefined();
      expect(fooDescriptor?.enumerable).toBe(true);
      expect(fooDescriptor?.configurable).toBe(true);
      expect(typeof fooDescriptor?.get).toBe('function');
      expect(fooDescriptor?.set).toBeUndefined();
    });

    it('should not allow setting properties (read-only getters)', () => {
      const instance = new StubClass();
      const descriptor = Object.getOwnPropertyDescriptor(instance, 'foo');
      expect(descriptor?.set).toBeUndefined();
    });
  });

  describe('Dynamic property access', () => {
    it('should access properties dynamically', () => {
      const instance = new StubClass();
      expect(instance['foo']).toBe('bar');
      expect(instance['num']).toBe(42);
    });

    it('should reflect changes in props object', () => {
      const instance = new StubClass();
      expect(instance.foo).toBe('bar');

      (instance as any).props.foo = 'baz';
      expect(instance.foo).toBe('baz');
    });
  });

  describe('Multiple instances', () => {
    it('should create independent instances', () => {
      const instance1 = new StubClass();
      const instance2 = new StubClass();

      expect(instance1.foo).toBe('bar');
      expect(instance2.foo).toBe('bar');

      (instance1 as any).props.foo = 'modified';

      expect(instance1.foo).toBe('modified');
      expect(instance2.foo).toBe('bar');
    });
  });
});
