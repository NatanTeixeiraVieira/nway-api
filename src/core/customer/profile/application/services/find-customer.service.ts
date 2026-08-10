import { CustomerRepository } from '@/core/customer/profile/domain/repositories/customer.repository';
import { CustomerContext } from '@/shared/application/auth/services/logged-user.service';
import { Email } from '@/shared/domain/vos/email.vo';

export class FindCustomerUserByIdService {
  constructor(private readonly customerRepository: CustomerRepository) {}

  async findByEmail(email: string): Promise<CustomerContext | null> {
    const customer = await this.customerRepository.findByEmail(
      Email.ensure(email),
    );

    if (!customer) return null;

    return {
      id: customer.id.value,
      context: 'customer',
      isEnabled: customer.active,
      permissions: [],
    };
  }
}
