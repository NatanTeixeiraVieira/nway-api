import { CustomerErrorCodeApp } from '@/core/customer/profile/application/error/code/customer-error-code-app';
import { CustomerOutputMapper } from '@/core/customer/profile/application/outputs/customer.output';
import { RegisterCustomerUseCase } from '@/core/customer/profile/application/usecases/register-customer/register-customer.usecase';
import { CustomerRepository } from '@/core/customer/profile/domain/repositories/customer.repository';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';

describe('RegisterCustomerUseCase unit tests', () => {
  let sut: RegisterCustomerUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let customerRepository: jest.Mocked<CustomerRepository>;
  let customerOutputMapper: { toOutput: jest.Mock };
  let authService: jest.Mocked<AuthService>;
  let envConfigService: jest.Mocked<EnvConfigService>;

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
      existsByEmail: jest.fn().mockResolvedValue(false),
      create: jest.fn(),
    } as unknown as jest.Mocked<CustomerRepository>;

    customerOutputMapper = {
      toOutput: jest.fn((customer) => customer.toJSON()),
    };

    authService = {
      createAuthUser: jest.fn(),
      sendVerificationEmail: jest.fn(),
      deleteAuthUser: jest.fn(),
    } as unknown as jest.Mocked<AuthService>;

    envConfigService = {
      getOrigin: jest.fn().mockReturnValue('https://app.nway.com'),
    } as unknown as jest.Mocked<EnvConfigService>;

    sut = new RegisterCustomerUseCase(
      uow,
      customerRepository,
      customerOutputMapper as unknown as CustomerOutputMapper,
      authService,
      envConfigService,
    );
  });

  it('should throw ConflictError when the email is already in use', async () => {
    customerRepository.existsByEmail.mockResolvedValueOnce(true);

    await expect(sut.execute(validInput())).rejects.toThrow(
      new ConflictError(CustomerErrorCodeApp.EMAIL_ALREADY_IN_USE),
    );

    expect(customerRepository.create).not.toHaveBeenCalled();
    expect(authService.createAuthUser).not.toHaveBeenCalled();
  });

  it('should register the customer and create its auth user on the happy path', async () => {
    const input = validInput();

    const result = await sut.execute(input);

    expect(customerRepository.create).toHaveBeenCalledTimes(1);
    expect(authService.createAuthUser).toHaveBeenCalledWith({
      emailVerified: false,
      enabled: true,
      email: input.email,
      password: input.password,
    });
    expect(authService.sendVerificationEmail).toHaveBeenCalledWith(
      input.email,
      { redirectUri: 'https://app.nway.com/customer/login' },
    );
    expect(authService.deleteAuthUser).not.toHaveBeenCalled();
    expect(result.email.value).toEqual(input.email);
  });

  it('should roll back the auth user it just created when sending the verification email fails', async () => {
    const input = validInput();
    authService.sendVerificationEmail.mockRejectedValueOnce(
      new Error('mail provider down'),
    );

    await expect(sut.execute(input)).rejects.toThrow('mail provider down');

    expect(authService.createAuthUser).toHaveBeenCalledTimes(1);
    expect(authService.deleteAuthUser).toHaveBeenCalledWith(input.email);
  });
});
