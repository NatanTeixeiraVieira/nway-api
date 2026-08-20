import { CookiesConstants } from '@/shared/application/auth/constants/cookies';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { CookiesService } from '@/shared/application/services/cookies.service';

export class SuperAdminAuthTokenService {
  constructor(
    private readonly envConfigService: EnvConfigService,
    private readonly cookiesService: CookiesService,
  ) {}

  setTokensInCookies(accessToken: string, refreshToken: string): void {
    // Anything that is not local development is assumed to be served over
    // HTTPS. Keying this on `=== 'production'` meant a staging deployment on
    // real HTTPS shipped its session cookies without the Secure flag.
    const isSecure = this.envConfigService.getNodeEnv() !== 'development';

    this.cookiesService.setCookie(
      CookiesConstants.SUPER_ADMIN_REFRESH_TOKEN,
      refreshToken,
      {
        httpOnly: true,
        secure: isSecure,
        maxAge: this.envConfigService.getSuperAdminRefreshTokenExpiresIn(),
        sameSite: 'strict',
        path: CookiesConstants.SUPER_ADMIN_REFRESH_TOKEN_PATH,
      },
    );

    this.cookiesService.setCookie(
      CookiesConstants.SUPER_ADMIN_ACCESS_TOKEN,
      accessToken,
      {
        httpOnly: true,
        secure: isSecure,
        maxAge: this.envConfigService.getSuperAdminAccessTokenExpiresIn(),
        sameSite: 'strict',
        path: CookiesConstants.SUPER_ADMIN_ACCESS_TOKEN_PATH,
      },
    );

    this.cookiesService.setCookie(
      CookiesConstants.SUPER_ADMIN_SESSION,
      JSON.stringify({ active: true }),
      {
        httpOnly: true,
        secure: isSecure,
        maxAge: this.envConfigService.getSuperAdminRefreshTokenExpiresIn(),
        sameSite: 'strict',
        path: CookiesConstants.SUPER_ADMIN_SESSION_PATH,
      },
    );
  }

  clearTokensCookies(): void {
    this.cookiesService.clearCookie(
      CookiesConstants.SUPER_ADMIN_REFRESH_TOKEN,
      { path: CookiesConstants.SUPER_ADMIN_REFRESH_TOKEN_PATH },
    );

    this.cookiesService.clearCookie(CookiesConstants.SUPER_ADMIN_ACCESS_TOKEN, {
      path: CookiesConstants.SUPER_ADMIN_ACCESS_TOKEN_PATH,
    });

    this.cookiesService.clearCookie(CookiesConstants.SUPER_ADMIN_SESSION, {
      path: CookiesConstants.SUPER_ADMIN_SESSION_PATH,
    });
  }
}
