import { CookiesConstants } from '@/shared/application/auth/constants/cookies';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { CookiesService } from '@/shared/application/services/cookies.service';

export class AuthTokenService {
  constructor(
    private readonly envConfigService: EnvConfigService,
    private readonly cookiesService: CookiesService,
  ) {}

  setTokensInCookies(accessToken: string, refreshToken: string): void {
    const isSecure = this.envConfigService.getNodeEnv() === 'production';

    this.cookiesService.setCookie(
      CookiesConstants.ESTABLISHMENT_REFRESH_TOKEN,
      refreshToken,
      {
        httpOnly: true,
        secure: isSecure,
        maxAge: this.envConfigService.getEstablishmentRefreshTokenExpiresIn(),
        sameSite: 'strict',
        path: CookiesConstants.ESTABLISHMENT_REFRESH_TOKEN_PATH,
      },
    );

    this.cookiesService.setCookie(
      CookiesConstants.ESTABLISHMENT_ACCESS_TOKEN,
      accessToken,
      {
        httpOnly: true,
        secure: isSecure,
        maxAge: this.envConfigService.getEstablishmentAccessTokenExpiresIn(),
        sameSite: 'strict',
        path: CookiesConstants.ESTABLISHMENT_ACCESS_TOKEN_PATH,
      },
    );

    this.cookiesService.setCookie(
      CookiesConstants.ESTABLISHMENT_SESSION,
      JSON.stringify({ active: true }),
      {
        httpOnly: true,
        secure: isSecure,
        maxAge: this.envConfigService.getEstablishmentRefreshTokenExpiresIn(),
        sameSite: 'strict',
        path: CookiesConstants.ESTABLISHMENT_SESSION_PATH,
      },
    );
  }

  clearTokensCookies(): void {
    this.cookiesService.clearCookie(
      CookiesConstants.ESTABLISHMENT_REFRESH_TOKEN,
      { path: CookiesConstants.ESTABLISHMENT_REFRESH_TOKEN_PATH },
    );

    this.cookiesService.clearCookie(
      CookiesConstants.ESTABLISHMENT_ACCESS_TOKEN,
      { path: CookiesConstants.ESTABLISHMENT_ACCESS_TOKEN_PATH },
    );

    this.cookiesService.clearCookie(CookiesConstants.ESTABLISHMENT_SESSION, {
      path: CookiesConstants.ESTABLISHMENT_SESSION_PATH,
    });
  }
}
