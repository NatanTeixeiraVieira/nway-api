import {
  CustomerAddressListItem,
  CustomerAddressQuery,
} from '@/core/customer/customer-addresses/application/queries/customer-address.query';
import { CustomerAddressSchema } from '@/core/customer/customer-addresses/infra/database/typeorm/schemas/customer-address.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class CustomerAddressTypeOrmQuery implements CustomerAddressQuery {
  constructor(
    @InjectRepository(CustomerAddressSchema)
    private readonly customerAddressRepository: Repository<CustomerAddressSchema>,
  ) {}

  async findByCustomerId(customerId: Id): Promise<CustomerAddressListItem[]> {
    const schemas = await this.customerAddressRepository.find({
      where: { customerId: customerId.value },
      relations: { city: { state: true } },
      order: { isDefault: 'DESC', createdAt: 'ASC' },
    });

    return schemas.map((schema) => ({
      id: schema.id,
      name: schema.name,
      postalCode: schema.postalCode,
      street: schema.street,
      streetNumber: schema.streetNumber,
      complement: schema.complement,
      neighborhood: schema.neighborhood,
      isDefault: schema.isDefault,
      city: {
        id: schema.city.id,
        name: schema.city.name,
        stateUf: schema.city.state.uf,
      },
    }));
  }
}
