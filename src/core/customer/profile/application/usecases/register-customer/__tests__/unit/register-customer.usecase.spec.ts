import { CustomerErrorCodeApp } from '@/core/customer/profile/application/error/code/customer-error-code-app';
import { CustomerOutputMapper } from '@/core/customer/profile/application/outputs/customer.output';
import { RegisterCustomerUseCase } from '@/core/customer/profile/application/usecases/register-customer/register-customer.usecase';
import { CustomerRepository } from '@/core/customer/profile/domain/repositories/customer.repository';
import { CustomerDataBuilder } from '@/core/customer/profile/domain/testing/helpers/customer-data-builder';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { MailService } from '@/shared/application/services/mail.service';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Email } from '@/shared/domain/vos/email.vo';

describe('RegisterCustomerUseCase unit tests', () => {
  let sut: RegisterCustomerUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let customerRepository: jest.Mocked<CustomerRepository>;
  let customerOutputMapper: { toOutput: jest.Mock };
  let authService: jest.Mocked<AuthService>;
  let envConfigService: jest.Mocked<EnvConfigService>;
  let mailService: jest.Mocked<MailService>;

  const validInput = () => ({
    name: 'Jane Doe',
    email: 'jane@example.com',
    password: 'S3cret!',
  });

  beforeEach(() => {
    jest.clearAllMocks();

    uow = {
      do: jest.fn(async (workFn) => await workFn(uow)),
      addAggregateRoot: jest.fn(),
      getAggregateRoots: jest.fn().mockReturnValue([]),
    } as unknown as jest.Mocked<UnitOfWork>;

    customerRepository = {
      findByEmail: jest.fn().mockResolvedValue(null),
      create: jest.fn(),
      update: jest.fn(),
    } as unknown as jest.Mocked<CustomerRepository>;

    customerOutputMapper = {
      toOutput: jest.fn((customer) => customer.toJSON()),
    };

    authService = {
      createAuthUser: jest.fn(),
      deleteAuthUser: jest.fn(),
      resetPassword: jest.fn(),
    } as unknown as jest.Mocked<AuthService>;

    envConfigService = {
      getOrigin: jest.fn().mockReturnValue('https://app.nway.com'),
    } as unknown as jest.Mocked<EnvConfigService>;

    mailService = {
      sendMail: jest.fn(),
    } as unknown as jest.Mocked<MailService>;

    sut = new RegisterCustomerUseCase(
      uow,
      customerRepository,
      customerOutputMapper as unknown as CustomerOutputMapper,
      authService,
      envConfigService,
      mailService,
    );
  });

  it('should throw ConflictError when the email already belongs to a verified customer', async () => {
    customerRepository.findByEmail.mockResolvedValueOnce(
      CustomerDataBuilder({ emailVerified: new Date() }),
    );

    await expect(sut.execute(validInput())).rejects.toThrow(
      new ConflictError(CustomerErrorCodeApp.EMAIL_ALREADY_IN_USE),
    );

    expect(customerRepository.create).not.toHaveBeenCalled();
    expect(authService.createAuthUser).not.toHaveBeenCalled();
  });

  it('should register the customer, create its auth user and send the verify email on the happy path', async () => {
    const input = validInput();

    const result = await sut.execute(input);

    expect(customerRepository.create).toHaveBeenCalledTimes(1);
    expect(authService.createAuthUser).toHaveBeenCalledWith({
      emailVerified: false,
      enabled: true,
      email: input.email,
      password: input.password,
    });
    expect(mailService.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: input.email,
        content: expect.stringContaining(
          'https://app.nway.com/br/customer/verify-email/',
        ),
      }),
    );
    expect(authService.deleteAuthUser).not.toHaveBeenCalled();
    expect(result.email.value).toEqual(input.email);
  });

  it('should roll back the auth user it just created when sending the verify email fails', async () => {
    const input = validInput();
    mailService.sendMail.mockRejectedValueOnce(new Error('mail provider down'));

    await expect(sut.execute(input)).rejects.toThrow('mail provider down');

    expect(authService.createAuthUser).toHaveBeenCalledTimes(1);
    expect(authService.deleteAuthUser).toHaveBeenCalledWith(input.email);
  });

  it('should update and resend the verify email, without erroring, when re-registering an unverified customer', async () => {
    const input = validInput();
    const existingCustomer = CustomerDataBuilder({
      email: new Email(input.email),
      emailVerified: null,
    });
    customerRepository.findByEmail.mockResolvedValueOnce(existingCustomer);

    const result = await sut.execute(input);

    expect(customerRepository.create).not.toHaveBeenCalled();
    expect(customerRepository.update).toHaveBeenCalledWith(existingCustomer);
    expect(authService.resetPassword).toHaveBeenCalledWith(
      input.email,
      input.password,
    );
    expect(authService.createAuthUser).not.toHaveBeenCalled();
    expect(mailService.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({ to: input.email }),
    );
    expect(result).toBeDefined();
  });

  it('should not fail re-registration when resending the verify email throws', async () => {
    const input = validInput();
    const existingCustomer = CustomerDataBuilder({ emailVerified: null });
    customerRepository.findByEmail.mockResolvedValueOnce(existingCustomer);
    mailService.sendMail.mockRejectedValueOnce(new Error('smtp down'));

    await expect(sut.execute(input)).resolves.toBeDefined();

    expect(customerRepository.update).toHaveBeenCalledWith(existingCustomer);
    expect(authService.deleteAuthUser).not.toHaveBeenCalled();
  });
});
