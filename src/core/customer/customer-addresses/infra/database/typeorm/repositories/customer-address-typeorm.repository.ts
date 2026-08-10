import { CustomerAddress } from '@/core/customer/customer-addresses/domain/entities/customer-address.aggregate';
import { CustomerAddressRepository } from '@/core/customer/customer-addresses/domain/repositories/customer-address.repository';
import { CustomerAddressTypeOrmRepositoryMapper } from '@/core/customer/customer-addresses/infra/database/typeorm/repositories/customer-address-typeorm-repository.mapper';
import { CustomerAddressSchema } from '@/core/customer/customer-addresses/infra/database/typeorm/schemas/customer-address.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsRelations, Repository } from 'typeorm';

export class CustomerAddressTypeOrmRepository implements CustomerAddressRepository {
  constructor(
    @InjectRepository(CustomerAddressSchema)
    private readonly customerAddressRepository: Repository<CustomerAddressSchema>,
  ) {}

  async findById(id: Id, customerId: Id): Promise<CustomerAddress | null> {
    const schema = await this.customerAddressRepository.findOne({
      where: { id: id.value, customerId: customerId.value },
      relations: this.getRelations(),
    });

    if (!schema) return null;

    return CustomerAddressTypeOrmRepositoryMapper.toEntity(schema);
  }

  async findByCustomerId(customerId: Id): Promise<CustomerAddress[]> {
    const schemas = await this.customerAddressRepository.find({
      where: { customerId: customerId.value },
      relations: this.getRelations(),
      order: { createdAt: 'ASC' },
    });

    return CustomerAddressTypeOrmRepositoryMapper.toEntityList(schemas);
  }

  async findDefaultByCustomerId(
    customerId: Id,
  ): Promise<CustomerAddress | null> {
    const schema = await this.customerAddressRepository.findOne({
      where: { customerId: customerId.value, isDefault: true },
      relations: this.getRelations(),
    });

    if (!schema) return null;

    return CustomerAddressTypeOrmRepositoryMapper.toEntity(schema);
  }

  async create(aggregate: CustomerAddress): Promise<void> {
    const schema = CustomerAddressTypeOrmRepositoryMapper.toSchema(aggregate);

    await this.customerAddressRepository.save(schema);
  }

  async update(aggregate: CustomerAddress): Promise<void> {
    const schema = CustomerAddressTypeOrmRepositoryMapper.toSchema(aggregate);

    await this.customerAddressRepository.save(schema);
  }

  async delete(aggregate: CustomerAddress): Promise<void> {
    const schema = CustomerAddressTypeOrmRepositoryMapper.toSchema(aggregate);

    await this.customerAddressRepository.softRemove(schema);
  }

  private getRelations(): FindOptionsRelations<CustomerAddressSchema> {
    return {
      city: true,
    };
  }
}
