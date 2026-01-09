import { EstablishmentErrorCode } from '@/core/establishment/company/domain/errors/code/establishment-error-code';
import { ValueObject } from '@/shared/domain/vos/value-object';

export class Color extends ValueObject {
  readonly value: string;

  constructor(value: string) {
    super();
    this.value = this.normalize(value);
    this.validate();
  }

  private normalize(value: string) {
    return value.toUpperCase();
  }

  private validate(): void {
    const hexRegex = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;

    if (!hexRegex.test(this.value)) {
      this.notification.addError(EstablishmentErrorCode.INVALID_COLOR, 'color');
    }
  }
}
