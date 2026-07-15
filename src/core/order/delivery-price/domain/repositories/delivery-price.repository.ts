import { DeliveryPrice } from '@/core/order/delivery-price/domain/entities/delivery-price.aggregate';
import { EstablishmentScopedRepository } from '@/shared/domain/repositories/establishment-scoped.repository';
import { Id } from '@/shared/domain/vos/id.vo';

export interface DeliveryPriceRepository extends EstablishmentScopedRepository<DeliveryPrice> {
  existsByRadiusKmAndEstablishmentId(
    radiusKm: number,
    establishmentId: Id,
    excludeCategoryId?: Id,
  ): Promise<boolean>;
}
