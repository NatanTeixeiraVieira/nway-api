import { ErrorCode } from '@/shared/domain/errors/code/error-code';
import { Cpf } from '@/shared/domain/vos/cpf.vo';

describe('Cpf VO unit tests', () => {
  it('should accept a CPF with valid check digits', () => {
    const cpf = new Cpf('12345678909');

    expect(cpf.notification.hasErrors()).toBe(false);
  });

  it('should reject a CPF with a wrong check digit', () => {
    const cpf = new Cpf('12345678900');

    expect(cpf.notification.hasErrors()).toBe(true);
    expect(cpf.notification.toJSON()).toContainEqual({
      cpf: [ErrorCode.INVALID_CPF],
    });
  });

  it('should reject a CPF with all repeated digits, even though it would pass the checksum formula', () => {
    const cpf = new Cpf('11111111111');

    expect(cpf.notification.hasErrors()).toBe(true);
  });

  it('should reject a value with the wrong length', () => {
    const cpf = new Cpf('123456789');

    expect(cpf.notification.hasErrors()).toBe(true);
  });
});
