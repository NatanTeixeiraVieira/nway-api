import { CustomerErrorCode } from '@/core/customer/profile/domain/errors/code/customer-error-code';
import {
  CustomerDataBuilder,
  validCpf,
} from '@/core/customer/profile/domain/testing/helpers/customer-data-builder';

describe('Customer aggregate unit tests', () => {
  describe('setCpf', () => {
    it('should define the CPF when the customer does not have one yet', () => {
      const customer = CustomerDataBuilder({ cpf: null });

      customer.setCpf(validCpf);

      expect(customer.hasErrors()).toBe(false);
      expect(customer.cpf?.value).toBe(validCpf);
    });

    it('should not allow changing the CPF once it has already been defined', () => {
      const customer = CustomerDataBuilder({ cpf: null });
      customer.setCpf(validCpf);

      const otherCpf = '11144477735';
      customer.setCpf(otherCpf);

      expect(customer.hasErrors()).toBe(true);
      expect(customer.cpf?.value).toBe(validCpf);
      expect(customer.notification.toJSON()).toEqual(
        expect.arrayContaining([
          { cpf: [CustomerErrorCode.CPF_ALREADY_DEFINED] },
        ]),
      );
    });
  });
});
