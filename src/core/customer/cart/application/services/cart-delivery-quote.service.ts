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

  async quote(customerId: Id, establishmentId: Id): Promise<CartDeliveryQuote> {
    const defaultAddress =
      await this.customerAddressRepository.findDefaultByCustomerId(customerId);

    if (!defaultAddress) return { available: false, price: null };

    return this.quoteForAddress(defaultAddress, establishmentId);
  }

  async quoteForAddress(
    address: CustomerAddress,
    establishmentId: Id,
  ): Promise<CartDeliveryQuote> {
    const postalInfo = await this.postalCodeService.findInfosByPostalCode(
      address.postalCode.value,
    );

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
