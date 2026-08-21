import { CustomerAuthTokenService } from '@/core/customer/profile/application/services/auth-tokens.service';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { UseCase } from '@/shared/application/usecases/use-case';

type Input = {
  refreshToken: string;
};

type Output = void;

// See CollaboratorLogoutUseCase: cookies alone do not end the Keycloak
// session, so a refresh token captured before logout would outlive it.
export class CustomerLogoutUseCase implements UseCase<Input, Output> {
  constructor(
    private readonly authService: AuthService,
    private readonly customerAuthTokenService: CustomerAuthTokenService,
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

    this.customerAuthTokenService.clearTokensCookies();
  }
}
