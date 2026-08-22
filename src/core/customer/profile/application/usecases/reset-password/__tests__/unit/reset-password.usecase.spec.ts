import { ResetPasswordUseCase } from '@/core/customer/profile/application/usecases/reset-password/reset-password.usecase';
import { CustomerErrorCode } from '@/core/customer/profile/domain/errors/code/customer-error-code';
import { CustomerRepository } from '@/core/customer/profile/domain/repositories/customer.repository';
import { CustomerDataBuilder } from '@/core/customer/profile/domain/testing/helpers/customer-data-builder';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

describe('ResetPasswordUseCase unit tests', () => {
  let sut: ResetPasswordUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let customerRepository: jest.Mocked<CustomerRepository>;
  let authService: jest.Mocked<AuthService>;

  beforeEach(() => {
    jest.clearAllMocks();

    uow = {
      do: jest.fn(async (workFn) => await workFn(uow)),
      addAggregateRoot: jest.fn(),
      getAggregateRoots: jest.fn().mockReturnValue([]),
    } as unknown as jest.Mocked<UnitOfWork>;

    customerRepository = {
      findById: jest.fn(),
      update: jest.fn(),
      tryConsumePasswordResetToken: jest.fn().mockResolvedValue(true),
    } as unknown as jest.Mocked<CustomerRepository>;

    authService = {
      resetPassword: jest.fn(),
    } as unknown as jest.Mocked<AuthService>;

    sut = new ResetPasswordUseCase(uow, customerRepository, authService);
  });

  it('should throw NotFoundError when no customer exists for the given id', async () => {
    customerRepository.findById.mockResolvedValueOnce(null);

    await expect(
      sut.execute({
        id: Id.ensure().value,
        token: 'valid-token',
        password: 'new-password',
      }),
    ).rejects.toThrow(NotFoundError);

    expect(authService.resetPassword).not.toHaveBeenCalled();
  });

  it('should reject an expired token without consuming it or calling the auth provider', async () => {
    const customer = CustomerDataBuilder({
      resetPasswordToken: 'valid-token',
      resetPasswordTokenCreatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    });
    customerRepository.findById.mockResolvedValueOnce(customer);

    await expect(
      sut.execute({
        id: customer.id.value,
        token: 'valid-token',
        password: 'new-password',
      }),
    ).rejects.toThrow(EntityValidationError);

    expect(
      customerRepository.tryConsumePasswordResetToken,
    ).not.toHaveBeenCalled();
    expect(authService.resetPassword).not.toHaveBeenCalled();
  });

  it('should throw ConflictError when the token was already consumed by a concurrent/prior request', async () => {
    const customer = CustomerDataBuilder({
      resetPasswordToken: 'valid-token',
      resetPasswordTokenCreatedAt: new Date(),
    });
    customerRepository.findById.mockResolvedValueOnce(customer);
    customerRepository.tryConsumePasswordResetToken.mockResolvedValueOnce(
      false,
    );

    await expect(
      sut.execute({
        id: customer.id.value,
        token: 'valid-token',
        password: 'new-password',
      }),
    ).rejects.toThrow(
      new ConflictError(
        CustomerErrorCode.RESET_PASSWORD_TOKEN_INVALID_OR_EXPIRED,
      ),
    );

    expect(authService.resetPassword).not.toHaveBeenCalled();
  });

  it('should reset the password on the auth provider when the token is valid', async () => {
    const customer = CustomerDataBuilder({
      resetPasswordToken: 'valid-token',
      resetPasswordTokenCreatedAt: new Date(),
    });
    customerRepository.findById.mockResolvedValueOnce(customer);

    await sut.execute({
      id: customer.id.value,
      token: 'valid-token',
      password: 'new-password',
    });

    expect(customerRepository.update).toHaveBeenCalledWith(customer);
    expect(authService.resetPassword).toHaveBeenCalledWith(
      customer.email.value,
      'new-password',
    );
  });
});
