import {
  PaymentMethod,
  PaymentMethodAudit,
  PaymentMethodProps,
} from '@/core/order/payment-method/domain/entities/payment-method.aggregate';
import { OutputMapper } from '@/shared/application/outputs/output-mapper';
import { EntityProps } from '@/shared/domain/entities/entity';

export type PaymentMethodOutput = PaymentMethodProps &
  EntityProps<PaymentMethodAudit>;

export class PaymentMethodOutputMapper extends OutputMapper<
  PaymentMethod,
  PaymentMethodOutput
> {}
