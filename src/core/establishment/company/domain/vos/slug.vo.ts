import { EstablishmentErrorCode } from '@/core/establishment/company/domain/errors/code/establishment-error-code';
import { ValueObject } from '@/shared/domain/vos/value-object';

// A slug becomes the first path segment of the storefront URL
// (/{locale}/{slug}), so it cannot be one of the segments the frontend
// already routes on, nor the locale itself.
const RESERVED_SLUGS = new Set([
  'api',
  'br',
  'customer',
  'establishment',
  'privacy',
  'super-admin',
]);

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

    // Exact match only: `establishment-do-joao` is a perfectly good slug, it
    // was the middleware's substring matching that made it look otherwise.
    if (RESERVED_SLUGS.has(this.value)) {
      this._notification.addError(EstablishmentErrorCode.RESERVED_SLUG, 'slug');
    }
  }
}
