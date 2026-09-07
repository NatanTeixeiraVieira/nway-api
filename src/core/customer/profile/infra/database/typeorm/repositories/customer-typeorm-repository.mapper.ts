import { Customer } from '@/core/customer/profile/domain/entities/customer.aggregate';
import { CustomerSchema } from '@/core/customer/profile/infra/database/typeorm/schemas/customer.schema';
import { Cpf } from '@/shared/domain/vos/cpf.vo';
import { Email } from '@/shared/domain/vos/email.vo';
import { PhoneNumber } from '@/shared/domain/vos/phone-number.vo';

export class CustomerTypeOrmRepositoryMapper {
  static toEntity(customerSchema: CustomerSchema): Customer {
    return new Customer({
      id: customerSchema.id,
      name: customerSchema.name,
      active: customerSchema.active,
      email: Email.ensure(customerSchema.email),
      cpf: customerSchema.cpf ? Cpf.ensure(customerSchema.cpf) : null,
      phoneNumber: customerSchema.phoneNumber
        ? PhoneNumber.ensure(customerSchema.phoneNumber)
        : null,
      resetPasswordToken: customerSchema.resetPasswordToken,
      resetPasswordTokenCreatedAt: customerSchema.resetPasswordTokenCreatedAt,
      emailVerified: customerSchema.emailVerified,
      verifyEmailToken: customerSchema.verifyEmailToken,
      verifyEmailTokenCreatedAt: customerSchema.verifyEmailTokenCreatedAt,
      audit: {
        createdAt: customerSchema.createdAt,
        updatedAt: customerSchema.updatedAt,
        disabledAt: customerSchema.disabledAt,
      },
    });
  }

  static toSchema(aggregate: Customer): CustomerSchema {
    return new CustomerSchema({
      id: aggregate.id.value,
      name: aggregate.name,
      email: aggregate.email.value,
      active: aggregate.active,
      cpf: aggregate.cpf?.value ?? null,
      phoneNumber: aggregate.phoneNumber?.value ?? null,
      resetPasswordToken: aggregate.resetPasswordToken,
      resetPasswordTokenCreatedAt: aggregate.resetPasswordTokenCreatedAt,
      emailVerified: aggregate.emailVerified,
      verifyEmailToken: aggregate.verifyEmailToken,
      verifyEmailTokenCreatedAt: aggregate.verifyEmailTokenCreatedAt,
      createdAt: aggregate.audit!.createdAt,
      updatedAt: aggregate.audit!.updatedAt,
      disabledAt: aggregate.audit!.disabledAt,
    });
  }
}
