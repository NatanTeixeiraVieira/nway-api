import { Customer } from '@/core/customer/profile/domain/entities/customer.aggregate';
import {
  CreateRepository,
  FindByIdRepository,
  UpdateRepository,
} from '@/shared/domain/repositories/repository';
import { Email } from '@/shared/domain/vos/email.vo';
import { Id } from '@/shared/domain/vos/id.vo';

export interface CustomerRepository
  extends
    CreateRepository<Customer>,
    UpdateRepository<Customer>,
    FindByIdRepository<Customer> {
  existsByEmail(email: string, excludeCustomerId?: Id): Promise<boolean>;
  findByEmail(email: Email): Promise<Customer | null>;
  tryConsumePasswordResetToken(
    id: Id,
    token: string,
    cutoff: Date,
  ): Promise<boolean>;
  tryConsumeEmailVerificationToken(
    id: Id,
    token: string,
    cutoff: Date,
  ): Promise<boolean>;
}
