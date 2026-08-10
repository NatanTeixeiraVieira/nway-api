import {
  CustomerAddress,
  CustomerAddressAudit,
  CustomerAddressProps,
} from '@/core/customer/customer-addresses/domain/entities/customer-address.aggregate';
import { OutputMapper } from '@/shared/application/outputs/output-mapper';
import { EntityProps } from '@/shared/domain/entities/entity';

export type CustomerAddressOutput = CustomerAddressProps &
  EntityProps<CustomerAddressAudit>;

export class CustomerAddressOutputMapper extends OutputMapper<
  CustomerAddress,
  CustomerAddressOutput
> {}
