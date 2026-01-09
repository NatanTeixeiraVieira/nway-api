import { EstablishmentErrorCode } from '@/core/establishment/company/domain/errors/code/establishment-error-code';
import { ValueObject } from '@/shared/domain/vos/value-object';

export class Slug extends ValueObject {
  readonly value: string;

  constructor(value: string) {
    super();
    this.value = this.normalize(value);
    this.validate();
  }

  private normalize(value: string): string {
    return value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .replace(/--+/g, '-');
  }

  private validate() {
    if (!this.value) {
      this._notification.addError(EstablishmentErrorCode.INVALID_SLUG, 'slug');
    }

    const isValidFormat = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(this.value);
    if (!isValidFormat) {
      this._notification.addError(EstablishmentErrorCode.INVALID_SLUG, 'slug');
    }
  }
}
