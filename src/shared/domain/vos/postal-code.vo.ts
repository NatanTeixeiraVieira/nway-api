import { ErrorCode } from '@/shared/domain/errors/code/error-code';
import { ValueObject } from '@/shared/domain/vos/value-object';

export class PostalCode extends ValueObject {
  readonly value: string;

  constructor(value: string) {
    super();
    this.value = this.normalize(value);
    this.validate();
  }

  private normalize(value: string): string {
    return value.replace(/\D/g, '');
  }

  private validate() {
    if (!/^\d{8}$/.test(this.value)) {
      this._notification.addError(ErrorCode.INVALID_POSTAL_CODE, 'postalCode');
      return;
    }

    if (/^(\d)\1{7}$/.test(this.value)) {
      this._notification.addError(ErrorCode.INVALID_POSTAL_CODE, 'postalCode');
    }
  }
}
