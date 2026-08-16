import { SuperAdminErrorCode } from '@/core/super-admin/auth/application/errors/code/super-admin-error-code-app';
import { SuperAdminAuthTokenService } from '@/core/super-admin/auth/application/services/auth-tokens.service';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';

type Input = {
  refreshToken: string;
};

type Output = void;

export class SuperAdminRefreshTokenUseCase implements UseCase<Input, Output> {
  constructor(
    private readonly authService: AuthService,
    private readonly authTokenService: SuperAdminAuthTokenService,
  ) {}

  async execute({ refreshToken }: Input): Promise<void> {
    let currentAccessToken: string;
    let currentRefreshToken: string;

    try {
      const loginResponse = await this.authService.refresh(refreshToken);

      currentAccessToken = loginResponse.accessToken;
      currentRefreshToken = loginResponse.refreshToken;
    } catch {
      throw new UnauthorizedError(SuperAdminErrorCode.INVALID_REFRESH_TOKEN);
    }

    this.authTokenService.setTokensInCookies(
      currentAccessToken,
      currentRefreshToken,
    );
  }
}
