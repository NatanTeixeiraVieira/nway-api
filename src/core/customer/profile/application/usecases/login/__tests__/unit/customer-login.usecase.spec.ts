import { CustomerErrorCodeApp } from '@/core/customer/profile/application/error/code/customer-error-code-app';
import { CustomerAuthTokenService } from '@/core/customer/profile/application/services/auth-tokens.service';
import { CustomerLoginUseCase } from '@/core/customer/profile/application/usecases/login/customer-login.usecase';
import { Customer } from '@/core/customer/profile/domain/entities/customer.aggregate';
import { CustomerRepository } from '@/core/customer/profile/domain/repositories/customer.repository';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';

describe('CustomerLoginUseCase unit tests', () => {
  let sut: CustomerLoginUseCase;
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

    authService = {
      login: jest.fn().mockResolvedValue({
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      }),
    } as unknown as jest.Mocked<AuthService>;

    customerRepository = {
      findByEmail: jest
        .fn()
        .mockResolvedValue({ active: true } as unknown as Customer),
    } as unknown as jest.Mocked<CustomerRepository>;

    authTokenService = {
      setTokensInCookies: jest.fn(),
    } as unknown as jest.Mocked<CustomerAuthTokenService>;

    sut = new CustomerLoginUseCase(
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

  it('should throw UnauthorizedError when the customer account is disabled', async () => {
    customerRepository.findByEmail.mockResolvedValueOnce({
      active: false,
    } as unknown as Customer);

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
});
