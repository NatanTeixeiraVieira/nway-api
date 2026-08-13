import {
  CookiesOptions,
  CookiesService,
} from '@/shared/application/services/cookies.service';
import { Injectable, Scope } from '@nestjs/common';

@Injectable({ scope: Scope.REQUEST })
export class CookiesFastifyService implements CookiesService {
  private httpSetCookie: CookiesService['setCookie'];
  private httpClearCookie: CookiesService['clearCookie'];

  setCookie(name: string, value: string, options: CookiesOptions) {
    this.httpSetCookie(name, value, options);
  }

  clearCookie(name: string, options?: Pick<CookiesOptions, 'path'>) {
    this.httpClearCookie(name, options);
  }

  initHttpSetCookie(httpSetCookie: CookiesService['setCookie']) {
    this.httpSetCookie = httpSetCookie;
  }

  initHttpClearCookie(httpClearCookie: CookiesService['clearCookie']) {
    this.httpClearCookie = httpClearCookie;
  }
}
