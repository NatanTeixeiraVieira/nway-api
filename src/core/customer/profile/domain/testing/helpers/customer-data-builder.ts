import { Customer } from '@/core/customer/profile/domain/entities/customer.aggregate';
import { Email } from '@/shared/domain/vos/email.vo';

export function CustomerDataBuilder(
  props?: Partial<Omit<Customer, 'id'> & { id: string }>,
): Customer {
  return new Customer({
    name: 'John Doe',
    email: new Email('customer@example.com'),
    cpf: null,
    phoneNumber: null,
    active: true,
    resetPasswordToken: null,
    resetPasswordTokenCreatedAt: null,
    emailVerified: new Date(),
    verifyEmailToken: null,
    verifyEmailTokenCreatedAt: null,
    audit: {
      createdAt: new Date(),
      updatedAt: new Date(),
      disabledAt: null,
    },
    ...props,
  });
}

export const validCpf = '52998224725';
