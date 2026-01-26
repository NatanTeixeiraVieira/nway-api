import { ErrorCode } from '@/shared/domain/errors/code/error-code';
import { ValueObject } from '@/shared/domain/vos/value-object';
import { validate as uuidValidate } from 'uuid';

export class Id extends ValueObject {
  readonly value: string;

  constructor(id?: string | null) {
    super();
    this.value = id || crypto.randomUUID();
    this.validate();
  }

  private validate(): void {
    const isValid = uuidValidate(this.value);
    if (!isValid) {
      this._notification.addError(ErrorCode.INVALID_ID, 'id');
    }
  }

  toString() {
    return this.value;
  }
}
