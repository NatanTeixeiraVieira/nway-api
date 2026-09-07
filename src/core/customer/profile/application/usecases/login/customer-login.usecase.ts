import { CustomerErrorCodeApp } from '@/core/customer/profile/application/error/code/customer-error-code-app';
import { CustomerAuthTokenService } from '@/core/customer/profile/application/services/auth-tokens.service';
import { CustomerRepository } from '@/core/customer/profile/domain/repositories/customer.repository';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Email } from '@/shared/domain/vos/email.vo';

type Input = {
  email: string;
  password: string;
};

type Output = void;

export class CustomerLoginUseCase implements UseCase<Input, Output> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly authService: AuthService,
    private readonly customerRepository: CustomerRepository,
    private readonly authTokenService: CustomerAuthTokenService,
  ) {}

  async execute({ email, password }: Input): Promise<void> {
    const customer = await this.customerRepository.findByEmail(
      Email.ensure(email),
    );

    if (!customer) {
      throw new UnauthorizedError(
        CustomerErrorCodeApp.INVALID_EMAIL_OR_PASSWORD,
      );
    }

    let accessToken: string;
    let refreshToken: string;

    try {
      const loginResponse = await this.authService.login({
        login: email,
        password,
      });

      accessToken = loginResponse.accessToken;
      refreshToken = loginResponse.refreshToken;
    } catch (error) {
      throw new UnauthorizedError(
        CustomerErrorCodeApp.INVALID_EMAIL_OR_PASSWORD,
      );
    }

    if (!customer.emailVerified) {
      throw new UnauthorizedError(
        CustomerErrorCodeApp.INVALID_EMAIL_OR_PASSWORD,
      );
    }

    if (!customer.active) {
      customer.reactivate();

      await this.uow.do(async () => {
        await this.customerRepository.update(customer);
      });
    }

    this.authTokenService.setTokensInCookies(accessToken, refreshToken);
  }
}
