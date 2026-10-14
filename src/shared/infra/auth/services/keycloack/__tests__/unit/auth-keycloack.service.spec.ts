import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { HttpService } from '@/shared/application/services/http.service';
import { AuthKeycloackService } from '@/shared/infra/auth/services/keycloack/auth-keycloack.service';

describe('AuthKeycloackService unit tests', () => {
  let sut: AuthKeycloackService;
  let httpService: jest.Mocked<HttpService>;
  let envConfigService: jest.Mocked<EnvConfigService>;

  beforeEach(() => {
    httpService = {
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      patch: jest.fn(),
      delete: jest.fn(),
    } as unknown as jest.Mocked<HttpService>;

    envConfigService = {
      getAuthServiceBaseUrl: jest.fn().mockReturnValue('http://localhost:8080'),
      getPlatformAdminUserLogin: jest.fn().mockReturnValue('admin'),
      getPlatformAdminUserPassword: jest.fn().mockReturnValue('admin-password'),
    } as unknown as jest.Mocked<EnvConfigService>;

    sut = new AuthKeycloackService(
      httpService,
      envConfigService,
      'super-admin',
      'nway-super-admin',
    );
  });

  describe('endSession', () => {
    it('should POST to the realm logout endpoint with the client id and refresh token as a form body', async () => {
      httpService.post.mockResolvedValueOnce({
        data: undefined,
        status: 204,
        statusText: 'No Content',
        headers: {},
      });

      await sut.endSession('a-refresh-token');

      expect(httpService.post).toHaveBeenCalledTimes(1);
      const [url, body, config] = httpService.post.mock.calls[0];
      expect(url).toBe(
        'http://localhost:8080/realms/super-admin/protocol/openid-connect/logout',
      );
      expect(body).toBeInstanceOf(URLSearchParams);
      expect((body as URLSearchParams).get('client_id')).toBe(
        'nway-super-admin',
      );
      expect((body as URLSearchParams).get('refresh_token')).toBe(
        'a-refresh-token',
      );
      expect(config?.headers?.['Content-Type']).toBe(
        'application/x-www-form-urlencoded',
      );
    });

    it('should propagate the error when Keycloak is unreachable', async () => {
      httpService.post.mockRejectedValueOnce(new Error('ECONNREFUSED'));

      await expect(sut.endSession('a-refresh-token')).rejects.toThrow(
        'ECONNREFUSED',
      );
    });
  });

  describe('user lookup by email', () => {
    const loginResponse = {
      data: { access_token: 'admin-token', refresh_token: 'admin-refresh' },
      status: 200,
      statusText: 'OK',
      headers: {},
    };

    it('should throw USER_NOT_FOUND when Keycloak returns no user for the email', async () => {
      httpService.post.mockResolvedValueOnce(loginResponse);
      httpService.get.mockResolvedValueOnce({
        data: [],
        status: 200,
        statusText: 'OK',
        headers: {},
      });

      await expect(
        sut.resetPassword('ghost@mail.com', 'new-password'),
      ).rejects.toThrow(new NotFoundError('USER_NOT_FOUND'));

      expect(httpService.put).not.toHaveBeenCalled();
    });

    it('should use the id of the first matching user', async () => {
      httpService.post.mockResolvedValueOnce(loginResponse);
      httpService.get.mockResolvedValueOnce({
        data: [{ id: 'user-1' }],
        status: 200,
        statusText: 'OK',
        headers: {},
      });
      httpService.put.mockResolvedValueOnce({
        data: undefined,
        status: 204,
        statusText: 'No Content',
        headers: {},
      });

      await sut.resetPassword('user@mail.com', 'new-password');

      expect(httpService.put.mock.calls[0][0]).toBe(
        'http://localhost:8080/admin/realms/super-admin/users/user-1/reset-password',
      );
    });
  });
});
