import { CustomerErrorCodeApp } from '@/core/customer/profile/application/error/code/customer-error-code-app';
import { CustomerAuthTokenService } from '@/core/customer/profile/application/services/auth-tokens.service';
import { CustomerLoginUseCase } from '@/core/customer/profile/application/usecases/login/customer-login.usecase';
import { CustomerRepository } from '@/core/customer/profile/domain/repositories/customer.repository';
import { CustomerDataBuilder } from '@/core/customer/profile/domain/testing/helpers/customer-data-builder';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';

describe('CustomerLoginUseCase unit tests', () => {
  let sut: CustomerLoginUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let authService: jest.Mocked<AuthService>;
  let customerRepository: jest.Mocked<CustomerRepository>;
  let authTokenService: jest.Mocked<CustomerAuthTokenService>;

  const validInput = () => ({
    email: 'jane@example.com',
    password: 'S3cret!',
  });

  const invalidCredentialsError = new UnauthorizedError(
    CustomerErrorCodeApp.INVALID_EMAIL_OR_PASSWORD,
  );

  beforeEach(() => {
    jest.clearAllMocks();

    uow = {
      do: jest.fn(async (workFn) => await workFn(uow)),
      addAggregateRoot: jest.fn(),
      getAggregateRoots: jest.fn().mockReturnValue([]),
    } as unknown as jest.Mocked<UnitOfWork>;

    authService = {
      login: jest.fn().mockResolvedValue({
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      }),
    } as unknown as jest.Mocked<AuthService>;

    customerRepository = {
      findByEmail: jest
        .fn()
        .mockResolvedValue(CustomerDataBuilder({ active: true })),
      update: jest.fn(),
    } as unknown as jest.Mocked<CustomerRepository>;

    authTokenService = {
      setTokensInCookies: jest.fn(),
    } as unknown as jest.Mocked<CustomerAuthTokenService>;

    sut = new CustomerLoginUseCase(
      uow,
      authService,
      customerRepository,
      authTokenService,
    );
  });

  it('should throw UnauthorizedError when the customer is not found', async () => {
    customerRepository.findByEmail.mockResolvedValueOnce(null);

    await expect(sut.execute(validInput())).rejects.toThrow(
      invalidCredentialsError,
    );

    expect(authService.login).not.toHaveBeenCalled();
  });

  it('should throw UnauthorizedError when the credential is rejected by the auth service', async () => {
    authService.login.mockRejectedValueOnce(new Error('invalid_grant'));

    await expect(sut.execute(validInput())).rejects.toThrow(
      invalidCredentialsError,
    );

    expect(authTokenService.setTokensInCookies).not.toHaveBeenCalled();
  });

  it('should set the auth tokens in cookies on the happy path', async () => {
    const input = validInput();

    await sut.execute(input);

    expect(authService.login).toHaveBeenCalledWith({
      login: input.email,
      password: input.password,
    });
    expect(authTokenService.setTokensInCookies).toHaveBeenCalledWith(
      'access-token',
      'refresh-token',
    );
  });

  it('should not write anything when an already active customer logs in', async () => {
    await sut.execute(validInput());

    expect(customerRepository.update).not.toHaveBeenCalled();
  });

  it('should reactivate the account when a previously disabled customer logs in with valid credentials', async () => {
    const customer = CustomerDataBuilder({ active: false });
    customerRepository.findByEmail.mockResolvedValueOnce(customer);

    await sut.execute(validInput());

    expect(customer.active).toBe(true);
    expect(customer.audit?.disabledAt).toBeNull();
    expect(customerRepository.update).toHaveBeenCalledWith(customer);
    expect(authTokenService.setTokensInCookies).toHaveBeenCalledWith(
      'access-token',
      'refresh-token',
    );
  });

  it('should not reactivate or leak the account state when credentials are invalid for a disabled customer', async () => {
    const customer = CustomerDataBuilder({ active: false });
    customerRepository.findByEmail.mockResolvedValueOnce(customer);
    authService.login.mockRejectedValueOnce(new Error('invalid_grant'));

    await expect(sut.execute(validInput())).rejects.toThrow(
      invalidCredentialsError,
    );

    expect(customer.active).toBe(false);
    expect(customerRepository.update).not.toHaveBeenCalled();
  });

  it('should throw UnauthorizedError when the customer has not verified their email', async () => {
    const customer = CustomerDataBuilder({ emailVerified: null });
    customerRepository.findByEmail.mockResolvedValueOnce(customer);

    await expect(sut.execute(validInput())).rejects.toThrow(
      new UnauthorizedError(CustomerErrorCodeApp.EMAIL_NOT_VERIFIED),
    );

    expect(authTokenService.setTokensInCookies).not.toHaveBeenCalled();
    expect(customerRepository.update).not.toHaveBeenCalled();
  });
});
