import { SuperAdminAuthTokenService } from '@/core/super-admin/auth/application/services/auth-tokens.service';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { UseCase } from '@/shared/application/usecases/use-case';

type Input = {
  refreshToken: string;
};

type Output = void;

export class SuperAdminLogoutUseCase implements UseCase<Input, Output> {
  constructor(
    private readonly authService: AuthService,
    private readonly authTokenService: SuperAdminAuthTokenService,
  ) {}

  async execute({ refreshToken }: Input): Promise<void> {
    if (refreshToken) {
      try {
        await this.authService.endSession(refreshToken);
      } catch {
        // Best-effort: Keycloak being unreachable must not prevent the
        // super-admin from clearing their local session.
      }
    }

    this.authTokenService.clearTokensCookies();
  }
}
