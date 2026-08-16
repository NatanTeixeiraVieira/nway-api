import { SuperAdminErrorCode } from '@/core/super-admin/auth/application/errors/code/super-admin-error-code-app';
import { SuperAdminAuthTokenService } from '@/core/super-admin/auth/application/services/auth-tokens.service';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { SUPER_ADMIN_REALM_ROLE } from '@/shared/domain/auth/roles/super-admin-role';
import { TokenPayload } from '@/shared/infra/auth/types/token-payload';
import { JwtService } from '@nestjs/jwt';

type Input = {
  email: string;
  password: string;
};

type Output = void;

// Every failure path below - wrong credentials, Keycloak unavailable, or a
// valid Keycloak user without the super-admin realm role - throws the exact
// same generic error. This is deliberate: the endpoint must not reveal
// whether a login failed because of bad credentials or because the user
// simply isn't a super-admin.
export class SuperAdminLoginUseCase implements UseCase<Input, Output> {
  constructor(
    private readonly authService: AuthService,
    private readonly authTokenService: SuperAdminAuthTokenService,
    private readonly jwtService: JwtService,
    private readonly envConfigService: EnvConfigService,
  ) {}

  async execute({ email, password }: Input): Promise<void> {
    let accessToken: string;
    let refreshToken: string;

    try {
      const loginResponse = await this.authService.login({
        login: email,
        password,
      });

      accessToken = loginResponse.accessToken;
      refreshToken = loginResponse.refreshToken;
    } catch {
      throw new UnauthorizedError(
        SuperAdminErrorCode.INVALID_EMAIL_OR_PASSWORD,
      );
    }

    let payload: TokenPayload;

    try {
      payload = this.jwtService.verify<TokenPayload>(accessToken, {
        publicKey: this.envConfigService.getSuperAdminJwtPublicKey(),
      });
    } catch {
      throw new UnauthorizedError(
        SuperAdminErrorCode.INVALID_EMAIL_OR_PASSWORD,
      );
    }

    if (!payload.realm_access?.roles?.includes(SUPER_ADMIN_REALM_ROLE)) {
      throw new UnauthorizedError(
        SuperAdminErrorCode.INVALID_EMAIL_OR_PASSWORD,
      );
    }

    this.authTokenService.setTokensInCookies(accessToken, refreshToken);
  }
}
