import { Customer } from '@/core/customer/profile/domain/entities/customer.aggregate';
import { CustomerRepository } from '@/core/customer/profile/domain/repositories/customer.repository';
import { CustomerTypeOrmRepositoryMapper } from '@/core/customer/profile/infra/database/typeorm/repositories/customer-typeorm-repository.mapper';
import { CustomerSchema } from '@/core/customer/profile/infra/database/typeorm/schemas/customer.schema';
import { Email } from '@/shared/domain/vos/email.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class CustomerTypeOrmRepository implements CustomerRepository {
  constructor(
    @InjectRepository(CustomerSchema)
    private readonly customerRepository: Repository<CustomerSchema>,
  ) {}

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

  async existsByEmail(email: string): Promise<boolean> {
    return await this.customerRepository.existsBy({ email });
  }
}
