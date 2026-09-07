import { ResendVerifyEmailUseCase } from '@/core/customer/profile/application/usecases/resend-verify-email/resend-verify-email.usecase';
import { CustomerRepository } from '@/core/customer/profile/domain/repositories/customer.repository';
import { CustomerDataBuilder } from '@/core/customer/profile/domain/testing/helpers/customer-data-builder';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { MailService } from '@/shared/application/services/mail.service';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';

describe('ResendVerifyEmailUseCase unit tests', () => {
  let sut: ResendVerifyEmailUseCase;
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

    sut = new ResendVerifyEmailUseCase(
      uow,
      customerRepository,
      mailService,
      envConfigService,
    );
  });

  it('should resolve silently and do nothing when the email does not exist', async () => {
    customerRepository.findByEmail.mockResolvedValueOnce(null);

    await expect(
      sut.execute({ email: 'unknown@example.com' }),
    ).resolves.toBeUndefined();

    expect(customerRepository.update).not.toHaveBeenCalled();
    expect(mailService.sendMail).not.toHaveBeenCalled();
  });

  it('should resolve silently and do nothing when the customer is already verified', async () => {
    const customer = CustomerDataBuilder({ emailVerified: new Date() });
    customerRepository.findByEmail.mockResolvedValueOnce(customer);

    await expect(
      sut.execute({ email: 'customer@example.com' }),
    ).resolves.toBeUndefined();

    expect(customerRepository.update).not.toHaveBeenCalled();
    expect(mailService.sendMail).not.toHaveBeenCalled();
  });

  it('should generate a new token, persist it and send the verify email when the customer is unverified', async () => {
    const customer = CustomerDataBuilder({
      emailVerified: null,
      verifyEmailToken: null,
      verifyEmailTokenCreatedAt: null,
    });
    customerRepository.findByEmail.mockResolvedValueOnce(customer);

    await sut.execute({ email: 'customer@example.com' });

    expect(customer.verifyEmailToken).not.toBeNull();
    expect(customer.verifyEmailTokenCreatedAt).not.toBeNull();
    expect(customerRepository.update).toHaveBeenCalledWith(customer);
    expect(mailService.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'customer@example.com',
        content: expect.stringContaining(customer.verifyEmailToken!),
      }),
    );
  });

  it('should not fail the request when sending the email throws', async () => {
    const customer = CustomerDataBuilder({
      emailVerified: null,
      verifyEmailToken: null,
      verifyEmailTokenCreatedAt: null,
    });
    customerRepository.findByEmail.mockResolvedValueOnce(customer);
    mailService.sendMail.mockRejectedValueOnce(new Error('smtp down'));

    await expect(
      sut.execute({ email: 'customer@example.com' }),
    ).resolves.toBeUndefined();

    expect(customerRepository.update).toHaveBeenCalledWith(customer);
  });
});
