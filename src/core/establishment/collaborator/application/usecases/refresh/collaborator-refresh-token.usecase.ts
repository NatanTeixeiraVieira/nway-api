import { AuthTokenService } from '@/core/establishment/collaborator/application/services/auth-tokens.service';
import { CollaboratorErrorCode } from '@/core/establishment/collaborator/domain/repositories/collaborator-error-code';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';

type Input = {
  refreshToken: string;
};

type Output = void;

export class CollaboratorRefreshTokenUseCase implements UseCase<Input, Output> {
  constructor(
    private readonly authService: AuthService,
    private readonly authTokenService: AuthTokenService,
  ) {}

  async execute({ refreshToken }: Input): Promise<void> {
    let currentAccessToken: string;
    let currentRefreshToken: string;

    try {
      const loginResponse = await this.authService.refresh(refreshToken);

      currentAccessToken = loginResponse.accessToken;
      currentRefreshToken = loginResponse.refreshToken;
    } catch (error) {
      throw new UnauthorizedError(CollaboratorErrorCode.INVALID_REFRESH_TOKEN);
    }

    this.authTokenService.setTokensInCookies(
      currentAccessToken,
      currentRefreshToken,
    );
  }
}
