import { ValueObject } from '@/shared/domain/vos/value-object';
import { validate as uuidValidate } from 'uuid';

export class Id extends ValueObject {
  readonly value: string;

  constructor(id?: string) {
    super();
    this.value = id || crypto.randomUUID();
    this.validate();
  }

  private validate(): void {
    const isValid = uuidValidate(this.value);
    if (!isValid) {
      this.notification.addError('O ID precisa ser um UUID válido', 'id');
    }
  }

  toString() {
    return this.value;
  }
}
