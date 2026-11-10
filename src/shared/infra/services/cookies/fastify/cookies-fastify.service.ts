import { Providers } from '@/shared/application/constants/providers';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import {
  CookiesOptions,
  CookiesService,
} from '@/shared/application/services/cookies.service';
import { Inject, Injectable, Scope } from '@nestjs/common';

@Injectable({ scope: Scope.REQUEST })
export class CookiesFastifyService implements CookiesService {
  private httpSetCookie: CookiesService['setCookie'];
  private httpClearCookie: CookiesService['clearCookie'];

  constructor(
    @Inject(Providers.ENV_CONFIG_SERVICE)
    private readonly envConfigService: EnvConfigService,
  ) {}

  // The API and the frontend live on different subdomains in production and
  // the frontend reads these cookies server-side, so they must be scoped to
  // the shared parent domain. A cookie is only cleared when the domain matches
  // the one it was set with.
  setCookie(name: string, value: string, options: CookiesOptions) {
    this.httpSetCookie(name, value, {
      ...options,
      domain: this.envConfigService.getCookiesDomain(),
    });
  }

  clearCookie(name: string, options?: Pick<CookiesOptions, 'path'>) {
    this.httpClearCookie(name, {
      ...options,
      domain: this.envConfigService.getCookiesDomain(),
    });
  }

  initHttpSetCookie(httpSetCookie: CookiesService['setCookie']) {
    this.httpSetCookie = httpSetCookie;
  }

  initHttpClearCookie(httpClearCookie: CookiesService['clearCookie']) {
    this.httpClearCookie = httpClearCookie;
  }
}
