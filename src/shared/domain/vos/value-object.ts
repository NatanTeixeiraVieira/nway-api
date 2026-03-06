import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import {
  Notifiable,
  Notification,
} from '@/shared/domain/validators/notification';

// TODO: Add attribute to store the instance field name to use in fields of errors
export abstract class ValueObject implements Notifiable {
  protected readonly _notification: Notification = new Notification();

  constructor() {
    Object.defineProperty(this, '_notification', {
      value: new Notification(),
      enumerable: false,
      writable: false,
    });
  }

  equals(vo: this): boolean {
    if (vo === null || vo === undefined) return false;

    if (vo.constructor.name !== this.constructor.name) return false;

    return ValueObject.isEqual(vo, this);
  }

  private static isEqual(a: ValueObject, b: ValueObject): boolean {
    if (a === b) return true;

    if (a == null || b == null) return a === b;
    if (typeof a !== 'object' || typeof b !== 'object') {
      return a === b;
    }

    if (a instanceof Date && b instanceof Date) {
      return a.getTime() === b.getTime();
    }

    if (Array.isArray(a) || Array.isArray(b)) {
      if (!Array.isArray(a) || !Array.isArray(b)) return false;
      if (a.length !== b.length) return false;
      for (let i = 0; i < a.length; i++) {
        if (!ValueObject.isEqual(a[i], b[i])) return false;
      }
      return true;
    }

    const aKeys = Object.keys(a);
    const bKeys = Object.keys(b);

    if (aKeys.length !== bKeys.length) return false;

    for (const key of aKeys) {
      if (!Object.prototype.hasOwnProperty.call(b, key)) return false;
      if (!ValueObject.isEqual(a[key], b[key])) return false;
    }

    return true;
  }

  get notification() {
    return this._notification;
  }

  // TODO Add unit tests
  static ensure<T extends ValueObject>(
    this: new (...args: any[]) => T,
    ...args: ConstructorParameters<new (...args: any[]) => T>
  ): T {
    const instance = new this(...args);

    if (instance._notification.hasErrors()) {
      throw new EntityValidationError(instance._notification.toJSON());
    }

    return instance;
  }
}
