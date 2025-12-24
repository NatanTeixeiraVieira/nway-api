import { ErrorCode } from '@/shared/domain/errors/code/error-code';
import { validateCpf } from '@/shared/domain/validators/class-validator-fields';
import { ValueObject } from '@/shared/domain/vos/value-object';

export class Cpf extends ValueObject {
  readonly value: string;

  constructor(value: string) {
    super();
    this.value = value;
    this.validate();
  }

  private validate(): void {
    const isValid = validateCpf(this.value);
    if (!isValid) {
      this._notification.addError(ErrorCode.INVALID_CPF, 'cpf');
    }
  }
}
