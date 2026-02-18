import { HttpContextInterceptor } from '@/shared/infra/interceptors/http-context.interceptor';
import { CookiesFastifyService } from '@/shared/infra/services/cookies/fastify/cookies-fastify.service';
import { of } from 'rxjs';

describe('HttpContextInterceptor unit tests', () => {
  let interceptor: HttpContextInterceptor;
  let mockCookiesService: jest.Mocked<CookiesFastifyService>;

  const createMockExecutionContext = (mockSetCookie: jest.Mock): any => {
    return {
      switchToHttp: jest.fn().mockReturnValue({
        getResponse: jest.fn().mockReturnValue({
          setCookie: mockSetCookie,
        }),
      }),
    };
  };

  const createMockCallHandler = (): any => {
    return {
      handle: jest.fn().mockReturnValue(of({})),
    };
  };

  beforeEach(() => {
    mockCookiesService = {
      initHttpSetCookie: jest.fn(),
    } as any;

    interceptor = new HttpContextInterceptor(mockCookiesService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should initialize cookies service with setCookie function', () => {
    const mockSetCookie = jest.fn();
    const context = createMockExecutionContext(mockSetCookie);
    const next = createMockCallHandler();

    interceptor.intercept(context, next);

    expect(mockCookiesService.initHttpSetCookie).toHaveBeenCalledTimes(1);
    expect(mockCookiesService.initHttpSetCookie).toHaveBeenCalledWith(
      expect.any(Function),
    );
  });

  it('should call next.handle() and return observable', () => {
    const mockSetCookie = jest.fn();
    const context = createMockExecutionContext(mockSetCookie);
    const next = createMockCallHandler();

    const result = interceptor.intercept(context, next);

    expect(next.handle).toHaveBeenCalledTimes(1);
    expect(result).toBeDefined();
  });

  it('should bind setCookie to response context', () => {
    const mockSetCookie = jest.fn();
    const context = createMockExecutionContext(mockSetCookie);
    const next = createMockCallHandler();

    interceptor.intercept(context, next);

    const capturedFunction =
      mockCookiesService.initHttpSetCookie.mock.calls[0][0];

    expect(typeof capturedFunction).toBe('function');
  });

  it('should get response from execution context', () => {
    const mockSetCookie = jest.fn();
    const context = createMockExecutionContext(mockSetCookie);
    const next = createMockCallHandler();

    interceptor.intercept(context, next);

    expect(context.switchToHttp).toHaveBeenCalledTimes(1);
    expect(context.switchToHttp().getResponse).toHaveBeenCalledTimes(1);
  });
});
