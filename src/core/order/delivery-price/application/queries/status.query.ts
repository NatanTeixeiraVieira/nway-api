import {
  Pagination,
  PaginationParams,
} from '@/shared/application/outputs/pagination';
import { Id } from '@/shared/domain/vos/id.vo';

export type FindDeliveryPricePaginated = Pagination<{
  id: string;
  radiusKm: number;
  price: number;
}>;

export type CheapestCoveringRadius = {
  price: number;
};

export interface DeliveryPriceQuery {
  findDeliveriesPricesByEstablishmentIdPaginated(
    establishmentId: Id,
    params: PaginationParams,
  ): Promise<FindDeliveryPricePaginated>;
  findCheapestCoveringRadius(
    establishmentId: Id,
    distanceKm: number,
  ): Promise<CheapestCoveringRadius | null>;
}
