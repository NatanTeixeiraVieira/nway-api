import { resetPasswordTokenExpiresTimeInMs } from '@/core/customer/profile/domain/entities/customer.aggregate';
import { CustomerErrorCode } from '@/core/customer/profile/domain/errors/code/customer-error-code';
import { CustomerRepository } from '@/core/customer/profile/domain/repositories/customer.repository';
import { CustomerErrorCodeApp } from '@/core/customer/profile/application/error/code/customer-error-code-app';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  id: string;
  token: string;
  password: string;
};

export class ResetPasswordUseCase implements UseCase<Input, void> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly customerRepository: CustomerRepository,
    private readonly authService: AuthService,
  ) {}

  async execute(input: Input): Promise<void> {
    const id = Id.ensure(input.id);
    const customer = await this.customerRepository.findById(id);

    if (!customer) {
      throw new NotFoundError(CustomerErrorCodeApp.CUSTOMER_NOT_FOUND);
    }

    customer.confirmPasswordReset(input.token);

    if (customer.hasErrors()) {
      throw new EntityValidationError(customer.notification.toJSON());
    }

    const cutoff = new Date(Date.now() - resetPasswordTokenExpiresTimeInMs);

    await this.uow.do(async () => {
      const consumed =
        await this.customerRepository.tryConsumePasswordResetToken(
          id,
          input.token,
          cutoff,
        );

      if (!consumed) {
        throw new ConflictError(
          CustomerErrorCode.RESET_PASSWORD_TOKEN_INVALID_OR_EXPIRED,
        );
      }

      await this.customerRepository.update(customer);
      await this.authService.resetPassword(
        customer.email.value,
        input.password,
      );
    });
  }
}
