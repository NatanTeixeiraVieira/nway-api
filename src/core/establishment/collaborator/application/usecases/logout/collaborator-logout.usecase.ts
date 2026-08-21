import { AuthTokenService } from '@/core/establishment/collaborator/application/services/auth-tokens.service';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { UseCase } from '@/shared/application/usecases/use-case';

type Input = {
  refreshToken: string;
};

type Output = void;

// Clearing the cookies only ends the session in this browser. Without
// endSession the Keycloak SSO session and the refresh token stay valid for
// their full lifetime, so a token captured before logout still works after
// it. Super-admin logout already did this; the other two had not.
export class CollaboratorLogoutUseCase implements UseCase<Input, Output> {
  constructor(
    private readonly authService: AuthService,
    private readonly authTokenService: AuthTokenService,
  ) {}

  async execute({ refreshToken }: Input): Promise<void> {
    if (refreshToken) {
      try {
        await this.authService.endSession(refreshToken);
      } catch {
        // Best-effort: Keycloak being unreachable must not stop the user from
        // clearing their local session.
      }
    }

    this.authTokenService.clearTokensCookies();
  }
}
