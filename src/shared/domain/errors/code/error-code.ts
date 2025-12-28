export class ErrorCode {
  static readonly INVALID_ID = 'INVALID_ID';
  static readonly INVALID_CPF = 'INVALID_CPF';
  static readonly INVALID_CNPJ = 'INVALID_CNPJ';
  static readonly INVALID_PHONE_NUMBER = 'INVALID_PHONE_NUMBER';
  static readonly INVALID_COORDINATES = 'INVALID_COORDINATES';
  static readonly INVALID_SLUG = 'INVALID_SLUG';
  static readonly ESTABLISHMENT_ACTIVE_REQUIRES_PAYER =
    'ESTABLISHMENT_ACTIVE_REQUIRES_PAYER';
  static readonly INVALID_EMAIL = 'INVALID_EMAIL';
  static readonly INVALID_POSTAL_CODE = 'INVALID_POSTAL_CODE';

  static minLength(min: number) {
    return `MinLength: ${min}`;
  }

  static maxLength(max: number) {
    return `MaxLength: ${max}`;
  }
}
