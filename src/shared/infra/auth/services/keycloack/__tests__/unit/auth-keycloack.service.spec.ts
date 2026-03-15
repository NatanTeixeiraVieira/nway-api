import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { AuthKeycloackService } from '../../auth-keycloack.service';

describe('AuthKeycloackService unit tests', () => {
  let sut: AuthKeycloackService;
  let httpService: any;
  let envConfigService: any;

  beforeEach(() => {
    httpService = {
      post: jest.fn(),
    };
    envConfigService = {
      getAuthServiceBaseUrl: jest.fn().mockReturnValue('http://keycloak:8080'),
      getAuthServiceClientId: jest.fn().mockReturnValue('nway-client'),
      getPlatformAdminUserLogin: jest.fn().mockReturnValue('admin'),
      getPlatformAdminUserPassword: jest.fn().mockReturnValue('admin-password'),
    };
    sut = new AuthKeycloackService(httpService, envConfigService);
  });

  describe('login', () => {
    it('should successfully login and return access and refresh tokens', async () => {
      const params = {
        login: 'user@example.com',
        password: 'password123',
      };

      const mockResponse = {
        data: {
          access_token: 'eyJhbGciOiJSUzI1NiIsInR5cC...',
          refresh_token: 'eyJhbGciOiJSUzI1NiIsInR5cC...',
          expires_in: 300,
          refresh_expires_in: 1800,
          token_type: 'Bearer',
          'not-before-policy': 0,
          session_state: 'session-uuid',
          scope: 'openid profile email',
        },
      };

      httpService.post.mockResolvedValue(mockResponse);

      const result = await sut.login(params);

      expect(envConfigService.getAuthServiceBaseUrl).toHaveBeenCalledTimes(1);
      expect(envConfigService.getAuthServiceClientId).toHaveBeenCalledTimes(1);
      expect(httpService.post).toHaveBeenCalledWith(
        'http://keycloak:8080/realms/nway/protocol/openid-connect/token',
        expect.any(Object),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        },
      );
      expect(result).toEqual({
        accessToken: 'eyJhbGciOiJSUzI1NiIsInR5cC...',
        refreshToken: 'eyJhbGciOiJSUzI1NiIsInR5cC...',
      });
    });

    it('should propagate errors from httpService when login fails', async () => {
      const params = {
        login: 'user@example.com',
        password: 'wrongpassword',
      };

      const error = new Error('Invalid credentials');
      httpService.post.mockRejectedValue(error);

      await expect(sut.login(params)).rejects.toThrow(error);
    });

    it('should send URLSearchParams with correct grant_type and credentials', async () => {
      const params = {
        login: 'testuser',
        password: 'testpass',
      };

      const mockResponse = {
        data: {
          access_token: 'token',
          refresh_token: 'refresh',
          expires_in: 300,
          refresh_expires_in: 1800,
          token_type: 'Bearer',
          'not-before-policy': 0,
          session_state: 'state',
          scope: 'openid',
        },
      };

      httpService.post.mockResolvedValue(mockResponse);

      await sut.login(params);

      const callArgs = httpService.post.mock.calls[0];
      const urlSearchParams = callArgs[1];

      expect(urlSearchParams.get('grant_type')).toBe('password');
      expect(urlSearchParams.get('client_id')).toBe('nway-client');
      expect(urlSearchParams.get('username')).toBe('testuser');
      expect(urlSearchParams.get('password')).toBe('testpass');
    });
  });

  describe('refresh', () => {
    it('should call the correct Keycloak token endpoint', async () => {
      httpService.post.mockResolvedValueOnce({
        data: { access_token: 'at', refresh_token: 'rt' },
      });

      await sut.refresh('any-token');

      expect(httpService.post).toHaveBeenCalledWith(
        'http://keycloak:8080/realms/nway/protocol/openid-connect/token',
        expect.any(URLSearchParams),
        expect.objectContaining({
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        }),
      );
    });

    it('should send the correct body params', async () => {
      httpService.post.mockResolvedValueOnce({
        data: { access_token: 'at', refresh_token: 'rt' },
      });

      await sut.refresh('my-refresh-token');

      const body: URLSearchParams = httpService.post.mock.calls[0][1];
      expect(body.get('grant_type')).toBe('refresh_token');
      expect(body.get('client_id')).toBe('nway-client');
      expect(body.get('refresh_token')).toBe('my-refresh-token');
    });

    it('should return accessToken and refreshToken mapped from the response', async () => {
      httpService.post.mockResolvedValueOnce({
        data: { access_token: 'new-access', refresh_token: 'new-refresh' },
      });

      const result = await sut.refresh('old-refresh-token');

      expect(result).toEqual({
        accessToken: 'new-access',
        refreshToken: 'new-refresh',
      });
    });

    it('should propagate errors thrown by httpService', async () => {
      httpService.post.mockRejectedValueOnce(new Error('Network error'));

      await expect(sut.refresh('any-token')).rejects.toThrow('Network error');
    });
  });

  describe('createAuthUser', () => {
    it('should successfully create an auth user', async () => {
      const user = {
        email: 'newuser@example.com',
        password: 'securepass123',
        enabled: true,
        emailVerified: false,
      };

      const loginResponse = {
        data: {
          access_token: 'admin-access-token',
          refresh_token: 'admin-refresh-token',
          expires_in: 300,
          refresh_expires_in: 1800,
          token_type: 'Bearer',
          'not-before-policy': 0,
          session_state: 'state',
          scope: 'openid',
        },
      };

      httpService.post
        .mockResolvedValueOnce(loginResponse)
        .mockResolvedValueOnce(undefined);

      await sut.createAuthUser(user);

      expect(envConfigService.getPlatformAdminUserLogin).toHaveBeenCalledTimes(
        1,
      );
      expect(
        envConfigService.getPlatformAdminUserPassword,
      ).toHaveBeenCalledTimes(1);
      expect(httpService.post).toHaveBeenCalledTimes(2);

      // First call should be for admin login
      const firstCall = httpService.post.mock.calls[0];
      expect(firstCall[0]).toContain('/protocol/openid-connect/token');

      // Second call should be for creating the user
      const secondCall = httpService.post.mock.calls[1];
      expect(secondCall[0]).toBe(
        'http://keycloak:8080/admin/realms/nway/users',
      );
      expect(secondCall[1]).toEqual({
        username: user.email,
        email: user.email,
        firstName: user.email,
        lastName: user.email,
        enabled: user.enabled,
        emailVerified: user.emailVerified,
        credentials: [
          {
            type: 'password',
            value: user.password,
            temporary: false,
          },
        ],
      });
      expect(secondCall[2]).toEqual({
        headers: {
          Authorization: 'Bearer admin-access-token',
          'Content-Type': 'application/json',
        },
      });
    });

    it('should use admin credentials to login before creating user', async () => {
      const user = {
        email: 'newuser@example.com',
        password: 'securepass123',
        enabled: true,
        emailVerified: false,
      };

      const loginResponse = {
        data: {
          access_token: 'admin-token',
          refresh_token: 'admin-refresh',
          expires_in: 300,
          refresh_expires_in: 1800,
          token_type: 'Bearer',
          'not-before-policy': 0,
          session_state: 'state',
          scope: 'openid',
        },
      };

      httpService.post
        .mockResolvedValueOnce(loginResponse)
        .mockResolvedValueOnce(undefined);

      await sut.createAuthUser(user);

      const adminLoginCall = httpService.post.mock.calls[0];
      const urlSearchParams = adminLoginCall[1];

      expect(urlSearchParams.get('username')).toBe('admin');
      expect(urlSearchParams.get('password')).toBe('admin-password');
    });

    it('should propagate errors from login', async () => {
      const user = {
        email: 'newuser@example.com',
        password: 'securepass123',
        enabled: true,
        emailVerified: false,
      };

      const error = new Error('Admin login failed');
      httpService.post.mockRejectedValueOnce(error);

      await expect(sut.createAuthUser(user)).rejects.toThrow(error);
    });

    it('should propagate errors from user creation', async () => {
      const user = {
        email: 'newuser@example.com',
        password: 'securepass123',
        enabled: true,
        emailVerified: false,
      };

      const loginResponse = {
        data: {
          access_token: 'admin-token',
          refresh_token: 'admin-refresh',
          expires_in: 300,
          refresh_expires_in: 1800,
          token_type: 'Bearer',
          'not-before-policy': 0,
          session_state: 'state',
          scope: 'openid',
        },
      };

      const createUserError = new Error('User creation failed');
      httpService.post
        .mockResolvedValueOnce(loginResponse)
        .mockRejectedValueOnce(createUserError);

      await expect(sut.createAuthUser(user)).rejects.toThrow(createUserError);
    });

    it('should pass correct auth headers when creating user', async () => {
      const user = {
        email: 'newuser@example.com',
        password: 'securepass123',
        enabled: true,
        emailVerified: false,
      };

      const accessToken = 'specific-admin-token-123';
      const loginResponse = {
        data: {
          access_token: accessToken,
          refresh_token: 'admin-refresh',
          expires_in: 300,
          refresh_expires_in: 1800,
          token_type: 'Bearer',
          'not-before-policy': 0,
          session_state: 'state',
          scope: 'openid',
        },
      };

      httpService.post
        .mockResolvedValueOnce(loginResponse)
        .mockResolvedValueOnce(undefined);

      await sut.createAuthUser(user);

      const createUserCall = httpService.post.mock.calls[1];
      expect(createUserCall[2].headers.Authorization).toBe(
        `Bearer ${accessToken}`,
      );
    });
  });

  describe('generateEmailVerificationCode', () => {
    it('should generate a 6-digit code', async () => {
      const code = await sut.generateEmailVerificationCode();

      expect(code).toHaveLength(6);
      expect(/^\d+$/.test(code)).toBe(true);
    });

    it('should generate different codes on multiple calls', async () => {
      const code1 = await sut.generateEmailVerificationCode();
      const code2 = await sut.generateEmailVerificationCode();
      const code3 = await sut.generateEmailVerificationCode();

      expect(code1).not.toBe(code2);
      expect(code2).not.toBe(code3);
      expect(code1).not.toBe(code3);
    });

    it('should only contain digits', async () => {
      for (let i = 0; i < 10; i++) {
        const code = await sut.generateEmailVerificationCode();
        expect(/^\d{6}$/.test(code)).toBe(true);
      }
    });

    it('should return a string', async () => {
      const code = await sut.generateEmailVerificationCode();

      expect(typeof code).toBe('string');
    });
  });

  describe('checkEmail', () => {
    beforeEach(() => {
      httpService = {
        post: jest.fn(),
        get: jest.fn(),
        put: jest.fn(),
      };
      envConfigService = {
        getAuthServiceBaseUrl: jest
          .fn()
          .mockReturnValue('http://keycloak:8080'),
        getAuthServiceClientId: jest.fn().mockReturnValue('nway-client'),
        getPlatformAdminUserLogin: jest.fn().mockReturnValue('admin'),
        getPlatformAdminUserPassword: jest
          .fn()
          .mockReturnValue('admin-password'),
      };
      sut = new AuthKeycloackService(httpService, envConfigService);
    });

    it('should successfully verify email', async () => {
      const email = 'user@example.com';
      const userId = 'user-uuid-123';

      const loginResponse = {
        data: {
          access_token: 'admin-access-token',
          refresh_token: 'admin-refresh-token',
          expires_in: 300,
          refresh_expires_in: 1800,
          token_type: 'Bearer',
          'not-before-policy': 0,
          session_state: 'state',
          scope: 'openid',
        },
      };

      const getUserResponse = {
        data: [{ id: userId }],
      };

      httpService.post.mockResolvedValueOnce(loginResponse);
      httpService.get.mockResolvedValueOnce(getUserResponse);
      httpService.put.mockResolvedValueOnce(undefined);

      await sut.checkEmail(email);

      expect(envConfigService.getPlatformAdminUserLogin).toHaveBeenCalledTimes(
        1,
      );
      expect(
        envConfigService.getPlatformAdminUserPassword,
      ).toHaveBeenCalledTimes(1);
      expect(httpService.post).toHaveBeenCalledTimes(1);
      expect(httpService.get).toHaveBeenCalledTimes(1);
      expect(httpService.put).toHaveBeenCalledTimes(1);

      // Verify admin login call
      const loginCall = httpService.post.mock.calls[0];
      expect(loginCall[0]).toContain('/protocol/openid-connect/token');

      // Verify get user call
      const getUserCall = httpService.get.mock.calls[0];
      expect(getUserCall[0]).toBe(
        `http://keycloak:8080/admin/realms/nway/users?email=${encodeURIComponent(email)}&exact=true`,
      );
      expect(getUserCall[1]).toEqual({
        headers: {
          Authorization: 'Bearer admin-access-token',
          'Content-Type': 'application/json',
        },
      });

      // Verify email verification call
      const updateCall = httpService.put.mock.calls[0];
      expect(updateCall[0]).toBe(
        `http://keycloak:8080/admin/realms/nway/users/${userId}`,
      );
      expect(updateCall[1]).toEqual({
        emailVerified: true,
      });
      expect(updateCall[2]).toEqual({
        headers: {
          Authorization: 'Bearer admin-access-token',
          'Content-Type': 'application/json',
        },
      });
    });

    it('should use admin credentials to login before checking email', async () => {
      const email = 'test@example.com';

      const loginResponse = {
        data: {
          access_token: 'admin-token',
          refresh_token: 'admin-refresh',
          expires_in: 300,
          refresh_expires_in: 1800,
          token_type: 'Bearer',
          'not-before-policy': 0,
          session_state: 'state',
          scope: 'openid',
        },
      };

      const getUserResponse = {
        data: [{ id: 'user-id' }],
      };

      httpService.post.mockResolvedValueOnce(loginResponse);
      httpService.get.mockResolvedValueOnce(getUserResponse);
      httpService.put.mockResolvedValueOnce(undefined);

      await sut.checkEmail(email);

      const adminLoginCall = httpService.post.mock.calls[0];
      const urlSearchParams = adminLoginCall[1];

      expect(urlSearchParams.get('username')).toBe('admin');
      expect(urlSearchParams.get('password')).toBe('admin-password');
    });

    it('should properly encode email in URL', async () => {
      const email = 'user+test@example.com';

      const loginResponse = {
        data: {
          access_token: 'admin-token',
          refresh_token: 'admin-refresh',
          expires_in: 300,
          refresh_expires_in: 1800,
          token_type: 'Bearer',
          'not-before-policy': 0,
          session_state: 'state',
          scope: 'openid',
        },
      };

      const getUserResponse = {
        data: [{ id: 'user-id' }],
      };

      httpService.post.mockResolvedValueOnce(loginResponse);
      httpService.get.mockResolvedValueOnce(getUserResponse);
      httpService.put.mockResolvedValueOnce(undefined);

      await sut.checkEmail(email);

      const getUserCall = httpService.get.mock.calls[0];
      expect(getUserCall[0]).toContain(encodeURIComponent(email));
      expect(getUserCall[0]).toContain('exact=true');
    });

    it('should throw NotFoundError when user is not found', async () => {
      const email = 'nonexistent@example.com';

      const loginResponse = {
        data: {
          access_token: 'admin-token',
          refresh_token: 'admin-refresh',
          expires_in: 300,
          refresh_expires_in: 1800,
          token_type: 'Bearer',
          'not-before-policy': 0,
          session_state: 'state',
          scope: 'openid',
        },
      };

      httpService.post.mockResolvedValueOnce(loginResponse);
      httpService.get.mockResolvedValueOnce(null);

      await expect(sut.checkEmail(email)).rejects.toThrow(
        new NotFoundError('USER_NOT_FOUND'),
      );
    });

    it('should propagate errors from login', async () => {
      const email = 'user@example.com';
      const error = new Error('Admin login failed');

      httpService.post.mockRejectedValueOnce(error);

      await expect(sut.checkEmail(email)).rejects.toThrow(error);
    });

    it('should propagate errors from get user request', async () => {
      const email = 'user@example.com';

      const loginResponse = {
        data: {
          access_token: 'admin-token',
          refresh_token: 'admin-refresh',
          expires_in: 300,
          refresh_expires_in: 1800,
          token_type: 'Bearer',
          'not-before-policy': 0,
          session_state: 'state',
          scope: 'openid',
        },
      };

      const getUserError = new Error('Failed to get user');
      httpService.post.mockResolvedValueOnce(loginResponse);
      httpService.get.mockRejectedValueOnce(getUserError);

      await expect(sut.checkEmail(email)).rejects.toThrow(getUserError);
    });

    it('should propagate errors from email verification', async () => {
      const email = 'user@example.com';

      const loginResponse = {
        data: {
          access_token: 'admin-token',
          refresh_token: 'admin-refresh',
          expires_in: 300,
          refresh_expires_in: 1800,
          token_type: 'Bearer',
          'not-before-policy': 0,
          session_state: 'state',
          scope: 'openid',
        },
      };

      const getUserResponse = {
        data: [{ id: 'user-id' }],
      };

      const verificationError = new Error('Email verification failed');
      httpService.post.mockResolvedValueOnce(loginResponse);
      httpService.get.mockResolvedValueOnce(getUserResponse);
      httpService.put.mockRejectedValueOnce(verificationError);

      await expect(sut.checkEmail(email)).rejects.toThrow(verificationError);
    });

    it('should pass correct auth headers when getting user', async () => {
      const email = 'user@example.com';
      const accessToken = 'specific-admin-token-456';

      const loginResponse = {
        data: {
          access_token: accessToken,
          refresh_token: 'admin-refresh',
          expires_in: 300,
          refresh_expires_in: 1800,
          token_type: 'Bearer',
          'not-before-policy': 0,
          session_state: 'state',
          scope: 'openid',
        },
      };

      const getUserResponse = {
        data: [{ id: 'user-id' }],
      };

      httpService.post.mockResolvedValueOnce(loginResponse);
      httpService.get.mockResolvedValueOnce(getUserResponse);
      httpService.put.mockResolvedValueOnce(undefined);

      await sut.checkEmail(email);

      const getUserCall = httpService.get.mock.calls[0];
      expect(getUserCall[1].headers.Authorization).toBe(
        `Bearer ${accessToken}`,
      );
    });

    it('should pass correct auth headers when updating user', async () => {
      const email = 'user@example.com';
      const accessToken = 'specific-admin-token-789';

      const loginResponse = {
        data: {
          access_token: accessToken,
          refresh_token: 'admin-refresh',
          expires_in: 300,
          refresh_expires_in: 1800,
          token_type: 'Bearer',
          'not-before-policy': 0,
          session_state: 'state',
          scope: 'openid',
        },
      };

      const getUserResponse = {
        data: [{ id: 'user-id' }],
      };

      httpService.post.mockResolvedValueOnce(loginResponse);
      httpService.get.mockResolvedValueOnce(getUserResponse);
      httpService.put.mockResolvedValueOnce(undefined);

      await sut.checkEmail(email);

      const updateCall = httpService.put.mock.calls[0];
      expect(updateCall[2].headers.Authorization).toBe(`Bearer ${accessToken}`);
    });

    it('should use correct userId in update URL', async () => {
      const email = 'user@example.com';
      const userId = 'specific-user-uuid-999';

      const loginResponse = {
        data: {
          access_token: 'admin-token',
          refresh_token: 'admin-refresh',
          expires_in: 300,
          refresh_expires_in: 1800,
          token_type: 'Bearer',
          'not-before-policy': 0,
          session_state: 'state',
          scope: 'openid',
        },
      };

      const getUserResponse = {
        data: [{ id: userId }],
      };

      httpService.post.mockResolvedValueOnce(loginResponse);
      httpService.get.mockResolvedValueOnce(getUserResponse);
      httpService.put.mockResolvedValueOnce(undefined);

      await sut.checkEmail(email);

      const updateCall = httpService.put.mock.calls[0];
      expect(updateCall[0]).toBe(
        `http://keycloak:8080/admin/realms/nway/users/${userId}`,
      );
    });
  });

  describe('deleteAuthUser', () => {
    beforeEach(() => {
      httpService = {
        post: jest.fn(),
        get: jest.fn(),
        delete: jest.fn(),
      };
      envConfigService = {
        getAuthServiceBaseUrl: jest
          .fn()
          .mockReturnValue('http://keycloak:8080'),
        getAuthServiceClientId: jest.fn().mockReturnValue('nway-client'),
        getPlatformAdminUserLogin: jest.fn().mockReturnValue('admin'),
        getPlatformAdminUserPassword: jest
          .fn()
          .mockReturnValue('admin-password'),
      };
      sut = new AuthKeycloackService(httpService, envConfigService);
    });

    it('should successfully delete an auth user', async () => {
      const email = 'user@example.com';
      const userId = 'user-uuid-123';

      const loginResponse = {
        data: {
          access_token: 'admin-access-token',
          refresh_token: 'admin-refresh-token',
          expires_in: 300,
          refresh_expires_in: 1800,
          token_type: 'Bearer',
          'not-before-policy': 0,
          session_state: 'state',
          scope: 'openid',
        },
      };

      const getUserResponse = {
        data: [{ id: userId }],
      };

      httpService.post.mockResolvedValueOnce(loginResponse);
      httpService.get.mockResolvedValueOnce(getUserResponse);
      httpService.delete.mockResolvedValueOnce(undefined);

      await sut.deleteAuthUser(email);

      expect(httpService.post).toHaveBeenCalledTimes(1);
      expect(httpService.get).toHaveBeenCalledTimes(1);
      expect(httpService.delete).toHaveBeenCalledTimes(1);

      const getCall = httpService.get.mock.calls[0];
      expect(getCall[0]).toBe(
        `http://keycloak:8080/admin/realms/nway/users?email=${encodeURIComponent(
          email,
        )}&exact=true`,
      );

      const deleteCall = httpService.delete.mock.calls[0];
      expect(deleteCall[0]).toBe(
        `http://keycloak:8080/admin/realms/nway/users/${userId}`,
      );
      expect(deleteCall[1]).toEqual({
        headers: {
          Authorization: 'Bearer admin-access-token',
          'Content-Type': 'application/json',
        },
      });
    });

    it('should use admin credentials for login', async () => {
      const email = 'user@example.com';
      const loginResponse = {
        data: {
          access_token: 'admin-token',
          refresh_token: 'admin-refresh',
          expires_in: 300,
          refresh_expires_in: 1800,
          token_type: 'Bearer',
          'not-before-policy': 0,
          session_state: 'state',
          scope: 'openid',
        },
      };
      const getUserResponse = { data: [{ id: 'id' }] };

      httpService.post.mockResolvedValueOnce(loginResponse);
      httpService.get.mockResolvedValueOnce(getUserResponse);
      httpService.delete.mockResolvedValueOnce(undefined);

      await sut.deleteAuthUser(email);

      const loginCall = httpService.post.mock.calls[0];
      const params = loginCall[1];
      expect(params.get('username')).toBe('admin');
      expect(params.get('password')).toBe('admin-password');
    });

    it('should throw NotFoundError when user not found', async () => {
      const email = 'nonexistent@example.com';
      const loginResponse = {
        data: {
          access_token: 'admin-token',
          refresh_token: 'admin-refresh',
          expires_in: 300,
          refresh_expires_in: 1800,
          token_type: 'Bearer',
          'not-before-policy': 0,
          session_state: 'state',
          scope: 'openid',
        },
      };

      httpService.post.mockResolvedValueOnce(loginResponse);
      httpService.get.mockResolvedValueOnce(null);

      await expect(sut.deleteAuthUser(email)).rejects.toThrow(
        new NotFoundError('USER_NOT_FOUND'),
      );
    });

    it('should propagate errors from login', async () => {
      const email = 'user@example.com';
      const error = new Error('login failed');

      httpService.post.mockRejectedValueOnce(error);

      await expect(sut.deleteAuthUser(email)).rejects.toThrow(error);
    });

    it('should propagate errors from get user request', async () => {
      const email = 'user@example.com';
      const loginResponse = {
        data: {
          access_token: 'admin-token',
          refresh_token: 'admin-refresh',
          expires_in: 300,
          refresh_expires_in: 1800,
          token_type: 'Bearer',
          'not-before-policy': 0,
          session_state: 'state',
          scope: 'openid',
        },
      };
      const getError = new Error('get user fail');

      httpService.post.mockResolvedValueOnce(loginResponse);
      httpService.get.mockRejectedValueOnce(getError);

      await expect(sut.deleteAuthUser(email)).rejects.toThrow(getError);
    });

    it('should propagate errors from delete request', async () => {
      const email = 'user@example.com';
      const loginResponse = {
        data: {
          access_token: 'admin-token',
          refresh_token: 'admin-refresh',
          expires_in: 300,
          refresh_expires_in: 1800,
          token_type: 'Bearer',
          'not-before-policy': 0,
          session_state: 'state',
          scope: 'openid',
        },
      };
      const getUserResponse = { data: [{ id: 'user-id' }] };
      const deleteError = new Error('delete failed');

      httpService.post.mockResolvedValueOnce(loginResponse);
      httpService.get.mockResolvedValueOnce(getUserResponse);
      httpService.delete.mockRejectedValueOnce(deleteError);

      await expect(sut.deleteAuthUser(email)).rejects.toThrow(deleteError);
    });
  });
});
