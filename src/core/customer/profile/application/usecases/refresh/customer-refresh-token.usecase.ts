import { CustomerErrorCodeApp } from '@/core/customer/profile/application/error/code/customer-error-code-app';
import { CustomerAuthTokenService } from '@/core/customer/profile/application/services/auth-tokens.service';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';

type Input = {
  refreshToken: string;
};

type Output = void;

export class CustomerRefreshTokenUseCase implements UseCase<Input, Output> {
  constructor(
    private readonly authService: AuthService,
    private readonly authTokenService: CustomerAuthTokenService,
  ) {}

  async execute({ refreshToken }: Input): Promise<void> {
    let currentAccessToken: string;
    let currentRefreshToken: string;

    try {
      const loginResponse = await this.authService.refresh(refreshToken);

      currentAccessToken = loginResponse.accessToken;
      currentRefreshToken = loginResponse.refreshToken;
    } catch (error) {
      this.authTokenService.clearTokensCookies();
      throw new UnauthorizedError(CustomerErrorCodeApp.INVALID_REFRESH_TOKEN);
    }

    this.authTokenService.setTokensInCookies(
      currentAccessToken,
      currentRefreshToken,
    );
  }
}
