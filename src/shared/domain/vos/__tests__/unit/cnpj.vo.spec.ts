import { ErrorCode } from '@/shared/domain/errors/code/error-code';
import { Cnpj } from '@/shared/domain/vos/cnpj.vo';

describe('Cnpj VO unit tests', () => {
  it('should accept a CNPJ with valid check digits', () => {
    const cnpj = new Cnpj('11222333000181');

    expect(cnpj.notification.hasErrors()).toBe(false);
  });

  it('should reject a CNPJ with a wrong check digit', () => {
    const cnpj = new Cnpj('11222333000180');

    expect(cnpj.notification.hasErrors()).toBe(true);
    expect(cnpj.notification.toJSON()).toContainEqual({
      cnpj: [ErrorCode.INVALID_CNPJ],
    });
  });

  it('should reject a CNPJ with all repeated digits, even though it would pass the checksum formula', () => {
    const cnpj = new Cnpj('11111111111111');

    expect(cnpj.notification.hasErrors()).toBe(true);
  });

  it('should reject a value with the wrong length', () => {
    const cnpj = new Cnpj('112223330001');

    expect(cnpj.notification.hasErrors()).toBe(true);
  });
});
