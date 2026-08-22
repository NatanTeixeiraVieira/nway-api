import { ForgotPasswordUseCase } from '@/core/customer/profile/application/usecases/forgot-password/forgot-password.usecase';
import { CustomerRepository } from '@/core/customer/profile/domain/repositories/customer.repository';
import { CustomerDataBuilder } from '@/core/customer/profile/domain/testing/helpers/customer-data-builder';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { MailService } from '@/shared/application/services/mail.service';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';

describe('ForgotPasswordUseCase unit tests', () => {
  let sut: ForgotPasswordUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let customerRepository: jest.Mocked<CustomerRepository>;
  let mailService: jest.Mocked<MailService>;
  let envConfigService: jest.Mocked<EnvConfigService>;

  beforeEach(() => {
    jest.clearAllMocks();

    uow = {
      do: jest.fn(async (workFn) => await workFn(uow)),
      addAggregateRoot: jest.fn(),
      getAggregateRoots: jest.fn().mockReturnValue([]),
    } as unknown as jest.Mocked<UnitOfWork>;

    customerRepository = {
      findByEmail: jest.fn(),
      update: jest.fn(),
    } as unknown as jest.Mocked<CustomerRepository>;

    mailService = {
      sendMail: jest.fn(),
    } as unknown as jest.Mocked<MailService>;

    envConfigService = {
      getOrigin: jest.fn().mockReturnValue('https://nway.com'),
    } as unknown as jest.Mocked<EnvConfigService>;

    sut = new ForgotPasswordUseCase(
      uow,
      customerRepository,
      mailService,
      envConfigService,
    );
  });

  // The whole point of this flow: the caller must not be able to tell an
  // unknown email apart from a known one, so nothing should happen when the
  // customer does not exist.
  it('should resolve silently and do nothing when the email does not exist', async () => {
    customerRepository.findByEmail.mockResolvedValueOnce(null);

    await expect(
      sut.execute({ email: 'unknown@example.com' }),
    ).resolves.toBeUndefined();

    expect(customerRepository.update).not.toHaveBeenCalled();
    expect(mailService.sendMail).not.toHaveBeenCalled();
  });

  it('should generate a reset token, persist it and send the reset email when the customer exists', async () => {
    const customer = CustomerDataBuilder({
      resetPasswordToken: null,
      resetPasswordTokenCreatedAt: null,
    });
    customerRepository.findByEmail.mockResolvedValueOnce(customer);

    await sut.execute({ email: 'customer@example.com' });

    expect(customer.resetPasswordToken).not.toBeNull();
    expect(customer.resetPasswordTokenCreatedAt).not.toBeNull();
    expect(customerRepository.update).toHaveBeenCalledWith(customer);
    expect(mailService.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'customer@example.com',
        content: expect.stringContaining(customer.resetPasswordToken!),
      }),
    );
  });

  it('should not fail the request when sending the email throws', async () => {
    const customer = CustomerDataBuilder({
      resetPasswordToken: null,
      resetPasswordTokenCreatedAt: null,
    });
    customerRepository.findByEmail.mockResolvedValueOnce(customer);
    mailService.sendMail.mockRejectedValueOnce(new Error('smtp down'));

    await expect(
      sut.execute({ email: 'customer@example.com' }),
    ).resolves.toBeUndefined();

    expect(customerRepository.update).toHaveBeenCalledWith(customer);
  });
});
