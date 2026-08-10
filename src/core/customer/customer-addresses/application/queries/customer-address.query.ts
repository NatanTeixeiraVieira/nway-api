import { Id } from '@/shared/domain/vos/id.vo';

export type CustomerAddressListItem = {
  id: string;
  name: string;
  postalCode: string;
  street: string;
  streetNumber: string | null;
  complement: string | null;
  neighborhood: string | null;
  isDefault: boolean;
  city: {
    id: string;
    name: string;
    stateUf: string;
  };
};

export interface CustomerAddressQuery {
  findByCustomerId(customerId: Id): Promise<CustomerAddressListItem[]>;
}
