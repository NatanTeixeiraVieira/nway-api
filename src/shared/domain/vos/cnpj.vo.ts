import { ErrorCode } from '@/shared/domain/errors/code/error-code';
import { validateCnpj } from '@/shared/domain/validators/class-validator-fields';
import { ValueObject } from '@/shared/domain/vos/value-object';

export class Cnpj extends ValueObject {
  constructor(readonly value: string) {
    super();
    this.validate();
  }

  private validate(): void {
    const isValid = validateCnpj(this.value);
    if (!isValid) {
      this._notification.addError(ErrorCode.INVALID_CNPJ, 'cnpj');
    }
  }
}
