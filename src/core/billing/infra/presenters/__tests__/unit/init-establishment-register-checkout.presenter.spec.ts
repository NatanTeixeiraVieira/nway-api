import { InitEstablishmentRegisterCheckoutOutput } from '@/core/billing/application/usecases/init-establishment-register-checkout/init-establishment-register-checkout.usecase';
import { InitEstablishmentRegisterCheckoutPresenter } from '@/core/billing/infra/presenters/init-establishment-register-checkout.presenter';

describe('FindAllCitiesByStatePresenter unit tests', () => {
  it('should create a presenter with all properties from output', () => {
    const output: InitEstablishmentRegisterCheckoutOutput = {
      url: 'https://payment-url.com.br/payment',
    };
    const presenter = new InitEstablishmentRegisterCheckoutPresenter(output);

    expect(presenter).toEqual(output);
  });

  it('should map only correct properties', () => {
    const item = {
      url: 'https://payment-url.com.br/payment',
      extra: 'extra',
    };
    const presenter = new InitEstablishmentRegisterCheckoutPresenter(item);

    const { extra, ...rest } = item;
    expect(presenter).toEqual({ ...rest });
  });
});
