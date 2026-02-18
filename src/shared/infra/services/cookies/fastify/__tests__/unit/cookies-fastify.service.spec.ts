import { CookiesOptions } from '@/shared/application/services/cookies.service';
import { CookiesFastifyService } from '@/shared/infra/services/cookies/fastify/cookies-fastify.service';

describe('CookiesFastifyService unit tests', () => {
  let service: CookiesFastifyService;

  beforeEach(() => {
    service = new CookiesFastifyService();
  });

  it('should call http service with correct params', () => {
    const mockSetCookie = jest.fn();

    service.initHttpSetCookie(mockSetCookie);

    const name = 'access_token';
    const value = '123';
    const options = { httpOnly: true } as CookiesOptions;

    service.setCookie(name, value, options);

    expect(mockSetCookie).toHaveBeenCalledTimes(1);
    expect(mockSetCookie).toHaveBeenCalledWith(name, value, options);
  });

  it('should allow to set the httpSetCookie method', () => {
    const firstMock = jest.fn();
    const secondMock = jest.fn();

    service.initHttpSetCookie(firstMock);
    service.initHttpSetCookie(secondMock);

    service.setCookie('test', 'value', {} as CookiesOptions);

    expect(firstMock).not.toHaveBeenCalled();
    expect(secondMock).toHaveBeenCalledTimes(1);
  });
});
