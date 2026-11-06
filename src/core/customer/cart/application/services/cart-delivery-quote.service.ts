import { haversineKm } from '@/core/customer/cart/application/services/haversine';
import { CustomerAddress } from '@/core/customer/customer-addresses/domain/entities/customer-address.aggregate';
import { CustomerAddressRepository } from '@/core/customer/customer-addresses/domain/repositories/customer-address.repository';
import { DeliveryPriceQuery } from '@/core/order/delivery-price/application/queries/status.query';
import { EstablishmentQuery } from '@/core/establishment/company/application/queries/establishment.query';
import { PostalCodeService } from '@/shared/application/services/postal-code.service';
import { Id } from '@/shared/domain/vos/id.vo';

export type CartDeliveryQuote = {
  available: boolean;
  price: number | null;
};

export class CartDeliveryQuoteService {
  constructor(
    private readonly customerAddressRepository: CustomerAddressRepository,
    private readonly postalCodeService: PostalCodeService,
    private readonly establishmentQuery: EstablishmentQuery,
    private readonly deliveryPriceQuery: DeliveryPriceQuery,
  ) {}

  // The default address wins over the informed postal code because it is the
  // one create-order delivers to, so the quoted price is the charged price.
  async quote(
    customerId: Id,
    establishmentId: Id,
    postalCode?: string,
  ): Promise<CartDeliveryQuote> {
    const defaultAddress =
      await this.customerAddressRepository.findDefaultByCustomerId(customerId);

    if (defaultAddress) {
      return this.quoteForAddress(defaultAddress, establishmentId);
    }

    if (!postalCode) return { available: false, price: null };

    return this.quoteForPostalCode(postalCode, establishmentId);
  }

  async quoteForAddress(
    address: CustomerAddress,
    establishmentId: Id,
  ): Promise<CartDeliveryQuote> {
    return this.quoteForPostalCode(address.postalCode.value, establishmentId);
  }

  private async quoteForPostalCode(
    postalCode: string,
    establishmentId: Id,
  ): Promise<CartDeliveryQuote> {
    const postalInfo =
      await this.postalCodeService.findInfosByPostalCode(postalCode);

    if (!postalInfo) return { available: false, price: null };

    const establishmentCoordinates =
      await this.establishmentQuery.findLatLngById(establishmentId);

    if (!establishmentCoordinates) return { available: false, price: null };

    const distanceKm = haversineKm(
      Number.parseFloat(postalInfo.location.coordinates.latitude),
      Number.parseFloat(postalInfo.location.coordinates.longitude),
      establishmentCoordinates.latitude,
      establishmentCoordinates.longitude,
    );

    const tier = await this.deliveryPriceQuery.findCheapestCoveringRadius(
      establishmentId,
      distanceKm,
    );

    if (!tier) return { available: false, price: null };

    return { available: true, price: tier.price };
  }
}
