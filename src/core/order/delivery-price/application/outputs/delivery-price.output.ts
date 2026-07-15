import {
  DeliveryPrice,
  DeliveryPriceAudit,
  DeliveryPriceProps,
} from '@/core/order/delivery-price/domain/entities/delivery-price.aggregate';
import { OutputMapper } from '@/shared/application/outputs/output-mapper';
import { EntityProps } from '@/shared/domain/entities/entity';

export type DeliveryPriceOutput = DeliveryPriceProps &
  EntityProps<DeliveryPriceAudit>;

export class DeliveryPriceOutputMapper extends OutputMapper<
  DeliveryPrice,
  DeliveryPriceOutput
> {}
