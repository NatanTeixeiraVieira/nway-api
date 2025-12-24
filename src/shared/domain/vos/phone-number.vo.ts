import { ErrorCode } from '@/shared/domain/errors/code/error-code';
import { ValueObject } from '@/shared/domain/vos/value-object';

export class PhoneNumber extends ValueObject {
  readonly value: string;

  constructor(value: string) {
    super();
    this.value = value.replace(/\D/g, '');
    this.validate();
  }

  private validate() {
    if (this.value.length !== 13 && this.value.length !== 12) {
      this._notification.addError(
        ErrorCode.INVALID_PHONE_NUMBER,
        'phoneNumber',
      );
    }

    this.validateBrazilianPhoneNumber();
  }

  private validateBrazilianPhoneNumber() {
    if (!this.value.startsWith('55')) {
      this._notification.addError(
        ErrorCode.INVALID_PHONE_NUMBER,
        'phoneNumber',
      );
    }
  }
}
