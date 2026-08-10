import { CustomerAddress } from '@/core/customer/customer-addresses/domain/entities/customer-address.aggregate';
import {
  CreateRepository,
  DeleteRepository,
  UpdateRepository,
} from '@/shared/domain/repositories/repository';
import { Id } from '@/shared/domain/vos/id.vo';

export interface CustomerAddressRepository
  extends
    CreateRepository<CustomerAddress>,
    UpdateRepository<CustomerAddress>,
    DeleteRepository<CustomerAddress> {
  findById(id: Id, customerId: Id): Promise<CustomerAddress | null>;
  findByCustomerId(customerId: Id): Promise<CustomerAddress[]>;
  findDefaultByCustomerId(customerId: Id): Promise<CustomerAddress | null>;
}
