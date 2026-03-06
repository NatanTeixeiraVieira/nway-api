import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { ValueObject } from '@/shared/domain/vos/value-object';

class StringValueObject extends ValueObject {
  constructor(readonly value: string) {
    super();
  }
}

class ComplexValueObject extends ValueObject {
  constructor(
    readonly prop1: string,
    readonly prop2: number,
  ) {
    super();
  }
}

class PositiveNumberValueObject extends ValueObject {
  constructor(readonly value: number) {
    super();
    if (value <= 0) {
      this.notification.addError('Value must be positive');
    }
  }
}

describe('ValueObject unit tests', () => {
  it('should be equals', () => {
    const valueObject1 = new StringValueObject('test');
    const valueObject2 = new StringValueObject('test');
    expect(valueObject1.equals(valueObject2)).toBeTruthy();

    const complexValueObject1 = new ComplexValueObject('test', 1);
    const complexValueObject2 = new ComplexValueObject('test', 1);
    expect(complexValueObject1.equals(complexValueObject2)).toBeTruthy();
  });

  it('should not be equals', () => {
    const valueObject1 = new StringValueObject('test');
    const valueObject2 = new StringValueObject('test2');
    expect(valueObject1.equals(valueObject2)).toBeFalsy();
    expect(valueObject1.equals(null as any)).toBeFalsy();
    expect(valueObject1.equals(undefined as any)).toBeFalsy();

    const complexValueObject1 = new ComplexValueObject('test', 1);
    const complexValueObject2 = new ComplexValueObject('test', 2);
    expect(complexValueObject1.equals(complexValueObject2)).toBeFalsy();
    expect(complexValueObject1.equals(null as any)).toBeFalsy();
    expect(complexValueObject2.equals(undefined as any)).toBeFalsy();
  });
});

describe('ensure', () => {
  it('should return instance when no errors', () => {
    const vo = PositiveNumberValueObject.ensure(5);
    expect(vo).toBeInstanceOf(PositiveNumberValueObject);
    expect(vo.value).toBe(5);
  });

  it('should throw EntityValidationError when has errors', () => {
    expect(() => PositiveNumberValueObject.ensure(-1)).toThrow(
      EntityValidationError,
    );
  });
});
