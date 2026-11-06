import { CartDeliveryQuoteService } from '@/core/customer/cart/application/services/cart-delivery-quote.service';
import { CustomerAddressDataBuilder } from '@/core/customer/customer-addresses/domain/testing/helpers/customer-address-data-builder';
import { CustomerAddressRepository } from '@/core/customer/customer-addresses/domain/repositories/customer-address.repository';
import { EstablishmentQuery } from '@/core/establishment/company/application/queries/establishment.query';
import { DeliveryPriceQuery } from '@/core/order/delivery-price/application/queries/status.query';
import { PostalCodeService } from '@/shared/application/services/postal-code.service';
import { Id } from '@/shared/domain/vos/id.vo';
import { PostalCode } from '@/shared/domain/vos/postal-code.vo';

describe('CartDeliveryQuoteService unit tests', () => {
  let sut: CartDeliveryQuoteService;
  let customerAddressRepository: jest.Mocked<CustomerAddressRepository>;
  let postalCodeService: jest.Mocked<PostalCodeService>;
  let establishmentQuery: jest.Mocked<EstablishmentQuery>;
  let deliveryPriceQuery: jest.Mocked<DeliveryPriceQuery>;

  const customerId = Id.ensure();
  const establishmentId = Id.ensure();
  const informedPostalCode = '01001000';
  const defaultAddressPostalCode = '85015420';

  beforeEach(() => {
    customerAddressRepository = {
      findDefaultByCustomerId: jest.fn().mockResolvedValue(null),
    } as unknown as jest.Mocked<CustomerAddressRepository>;

    postalCodeService = {
      findInfosByPostalCode: jest.fn().mockResolvedValue({
        location: { coordinates: { latitude: '-25.39', longitude: '-51.46' } },
      }),
    } as unknown as jest.Mocked<PostalCodeService>;

    establishmentQuery = {
      findLatLngById: jest
        .fn()
        .mockResolvedValue({ latitude: -25.39, longitude: -51.46 }),
    } as unknown as jest.Mocked<EstablishmentQuery>;

    deliveryPriceQuery = {
      findCheapestCoveringRadius: jest.fn().mockResolvedValue({ price: 10 }),
    } as unknown as jest.Mocked<DeliveryPriceQuery>;

    sut = new CartDeliveryQuoteService(
      customerAddressRepository,
      postalCodeService,
      establishmentQuery,
      deliveryPriceQuery,
    );
  });

  it('should quote the default address even when a postal code is informed', async () => {
    customerAddressRepository.findDefaultByCustomerId.mockResolvedValue(
      CustomerAddressDataBuilder({
        postalCode: new PostalCode(defaultAddressPostalCode),
      }),
    );

    const output = await sut.quote(
      customerId,
      establishmentId,
      informedPostalCode,
    );

    expect(output).toEqual({ available: true, price: 10 });
    expect(postalCodeService.findInfosByPostalCode).toHaveBeenCalledWith(
      defaultAddressPostalCode,
    );
  });

  it('should quote the informed postal code when there is no default address', async () => {
    const output = await sut.quote(
      customerId,
      establishmentId,
      informedPostalCode,
    );

    expect(output).toEqual({ available: true, price: 10 });
    expect(postalCodeService.findInfosByPostalCode).toHaveBeenCalledWith(
      informedPostalCode,
    );
  });

  it('should be unavailable when the informed postal code is beyond every delivery tier', async () => {
    deliveryPriceQuery.findCheapestCoveringRadius.mockResolvedValue(null);

    const output = await sut.quote(
      customerId,
      establishmentId,
      informedPostalCode,
    );

    expect(output).toEqual({ available: false, price: null });
  });

  it('should be unavailable when the informed postal code does not exist', async () => {
    postalCodeService.findInfosByPostalCode.mockResolvedValue(null);

    const output = await sut.quote(
      customerId,
      establishmentId,
      informedPostalCode,
    );

    expect(output).toEqual({ available: false, price: null });
    expect(
      deliveryPriceQuery.findCheapestCoveringRadius,
    ).not.toHaveBeenCalled();
  });

  it('should be unavailable when there is neither a default address nor a postal code', async () => {
    const output = await sut.quote(customerId, establishmentId);

    expect(output).toEqual({ available: false, price: null });
    expect(postalCodeService.findInfosByPostalCode).not.toHaveBeenCalled();
  });
});
