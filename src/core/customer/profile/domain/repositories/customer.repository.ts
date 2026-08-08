import { Customer } from '@/core/customer/profile/domain/entities/customer.aggregate';
import { CreateRepository } from '@/shared/domain/repositories/repository';
import { Email } from '@/shared/domain/vos/email.vo';

export interface CustomerRepository extends CreateRepository<Customer> {
  existsByEmail(email: string): Promise<boolean>;
  findByEmail(email: Email): Promise<Customer | null>;
}
