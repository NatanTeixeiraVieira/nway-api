import { ErrorCode } from '@/shared/domain/errors/code/error-code';
import { ValueObject } from '@/shared/domain/vos/value-object';

export class Email extends ValueObject {
  readonly value: string;

  constructor(value: string) {
    super();
    this.value = this.normalize(value);
    this.validate();
  }

  private normalize(value: string): string {
    return value.trim().toLowerCase();
  }

  private validate() {
    if (!this.value) {
      this._notification.addError(ErrorCode.INVALID_EMAIL, 'email');
      return;
    }

    const isValidFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.value);

    if (!isValidFormat) {
      this._notification.addError(ErrorCode.INVALID_EMAIL, 'email');
    }
  }
}
