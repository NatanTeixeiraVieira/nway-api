import { Customer } from '@/core/customer/profile/domain/entities/customer.aggregate';
import { CustomerRepository } from '@/core/customer/profile/domain/repositories/customer.repository';
import { CustomerTypeOrmRepositoryMapper } from '@/core/customer/profile/infra/database/typeorm/repositories/customer-typeorm-repository.mapper';
import { CustomerSchema } from '@/core/customer/profile/infra/database/typeorm/schemas/customer.schema';
import { Email } from '@/shared/domain/vos/email.vo';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';

export class CustomerTypeOrmRepository implements CustomerRepository {
  constructor(
    @InjectRepository(CustomerSchema)
    private readonly customerRepository: Repository<CustomerSchema>,
  ) {}

  async findById(id: Id): Promise<Customer | null> {
    const schema = await this.customerRepository.findOneBy({
      id: id.value,
    });

    if (!schema) return null;

    return CustomerTypeOrmRepositoryMapper.toEntity(schema);
  }

  async findByEmail(email: Email): Promise<Customer | null> {
    const schema = await this.customerRepository.findOneBy({
      email: email.value,
    });

    if (!schema) return null;

    return CustomerTypeOrmRepositoryMapper.toEntity(schema);
  }

  async create(aggregate: Customer): Promise<void> {
    const schema = CustomerTypeOrmRepositoryMapper.toSchema(aggregate);
    await this.customerRepository.save(schema);
  }

  async update(aggregate: Customer): Promise<void> {
    const schema = CustomerTypeOrmRepositoryMapper.toSchema(aggregate);
    await this.customerRepository.save(schema);
  }

  async existsByEmail(email: string, excludeCustomerId?: Id): Promise<boolean> {
    if (excludeCustomerId) {
      return await this.customerRepository.existsBy({
        email,
        id: Not(excludeCustomerId.value),
      });
    }

    return await this.customerRepository.existsBy({ email });
  }
}
