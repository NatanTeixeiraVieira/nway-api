import {
  Customer,
  CustomerAudit,
  CustomerProps,
} from '@/core/customer/profile/domain/entities/customer.aggregate';
import { OutputMapper } from '@/shared/application/outputs/output-mapper';
import { EntityProps } from '@/shared/domain/entities/entity';

export type CustomerOutput = CustomerProps & EntityProps<CustomerAudit>;

export class CustomerOutputMapper extends OutputMapper<
  Customer,
  CustomerOutput
> {}
