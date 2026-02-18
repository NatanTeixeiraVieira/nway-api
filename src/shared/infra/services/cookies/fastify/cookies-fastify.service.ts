import {
  CookiesOptions,
  CookiesService,
} from '@/shared/application/services/cookies.service';
import { Injectable, Scope } from '@nestjs/common';

@Injectable({ scope: Scope.REQUEST })
export class CookiesFastifyService implements CookiesService {
  private httpSetCookie: CookiesService['setCookie'];

  setCookie(name: string, value: string, options: CookiesOptions) {
    this.httpSetCookie(name, value, options);
  }

  initHttpSetCookie(httpSetCookie: CookiesService['setCookie']) {
    this.httpSetCookie = httpSetCookie;
  }
}
