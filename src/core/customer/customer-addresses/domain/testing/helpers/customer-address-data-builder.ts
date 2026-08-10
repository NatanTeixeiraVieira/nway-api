import { CustomerAddress } from '@/core/customer/customer-addresses/domain/entities/customer-address.aggregate';
import { Id } from '@/shared/domain/vos/id.vo';
import { PostalCode } from '@/shared/domain/vos/postal-code.vo';

export function CustomerAddressDataBuilder(
  props?: Partial<Omit<CustomerAddress, 'id'> & { id: string }>,
): CustomerAddress {
  return new CustomerAddress({
    customerId: Id.ensure(),
    name: 'Casa',
    postalCode: new PostalCode('12345678'),
    street: 'Rua das Flores',
    streetNumber: '123',
    complement: null,
    neighborhood: 'Centro',
    cityId: Id.ensure(),
    isDefault: false,
    audit: {
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
    },
    ...props,
  });
}
