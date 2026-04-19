import {
  AuthLoginParams,
  AuthLoginResponse,
  AuthService,
  CreateAuthUserParams,
  UpdateAuthUserParams,
} from '@/shared/application/auth/services/auth.service';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { HttpService } from '@/shared/application/services/http.service';
import { randomBytes } from 'node:crypto';

type KeycloackLoginResponse = {
  access_token: string;
  expires_in: number;
  refresh_expires_in: number;
  refresh_token: string;
  token_type: string;
  'not-before-policy': number;
  session_state: string;
  scope: string;
};

export class AuthKeycloackService implements AuthService {
  constructor(
    private readonly httpService: HttpService,
    private readonly envConfigService: EnvConfigService,
  ) {}

  async createAuthUser(user: CreateAuthUserParams): Promise<void> {
    const { accessToken } = await this.login({
      login: this.envConfigService.getPlatformAdminUserLogin(),
      password: this.envConfigService.getPlatformAdminUserPassword(),
    });

    const baseUrl = this.envConfigService.getAuthServiceBaseUrl();
    const url = `${baseUrl}/admin/realms/nway/users`;
    const body = {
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
    };
    await this.httpService.post(url, body, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });
  }

  // TODO The username is read-only in Keycloak; to make it read-only, replace the email address in the username with another field.
  async updateAuthUser(user: UpdateAuthUserParams): Promise<void> {
    const { accessToken } = await this.login({
      login: this.envConfigService.getPlatformAdminUserLogin(),
      password: this.envConfigService.getPlatformAdminUserPassword(),
    });

    const { userId } = await this.findUserByEmail(
      user.previousEmail,
      accessToken,
    );

    const baseUrl = this.envConfigService.getAuthServiceBaseUrl();
    const updateUrl = `${baseUrl}/admin/realms/nway/users/${userId}`;

    const body: Record<string, unknown> = {
      email: user.email,
      firstName: user.email,
      lastName: user.email,
      enabled: user.enabled,
      emailVerified: user.emailVerified,
    };

    if (user.password) {
      body.credentials = [
        {
          type: 'password',
          value: user.password,
          temporary: false,
        },
      ];
    }

    await this.httpService.put(updateUrl, body, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });
  }

  async deactivateAuthUser(email: string): Promise<void> {
    const { accessToken } = await this.login({
      login: this.envConfigService.getPlatformAdminUserLogin(),
      password: this.envConfigService.getPlatformAdminUserPassword(),
    });

    const { userId } = await this.findUserByEmail(email, accessToken);

    const baseUrl = this.envConfigService.getAuthServiceBaseUrl();
    const updateUrl = `${baseUrl}/admin/realms/nway/users/${userId}`;

    await this.httpService.put(
      updateUrl,
      { enabled: false },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      },
    );
  }

  async checkEmail(email: string): Promise<void> {
    const baseUrl = this.envConfigService.getAuthServiceBaseUrl();

    const { accessToken } = await this.login({
      login: this.envConfigService.getPlatformAdminUserLogin(),
      password: this.envConfigService.getPlatformAdminUserPassword(),
    });

    const { userId } = await this.findUserByEmail(email, accessToken);

    const updateUrl = `${baseUrl}/admin/realms/nway/users/${userId}`;

    const body = {
      emailVerified: true,
    };

    await this.httpService.put(updateUrl, body, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });
  }

  async activateAuthUser(email: string): Promise<void> {
    const baseUrl = this.envConfigService.getAuthServiceBaseUrl();

    const { accessToken } = await this.login({
      login: this.envConfigService.getPlatformAdminUserLogin(),
      password: this.envConfigService.getPlatformAdminUserPassword(),
    });

    const { userId } = await this.findUserByEmail(email, accessToken);

    const updateUrl = `${baseUrl}/admin/realms/nway/users/${userId}`;

    const body = {
      enabled: true,
    };

    await this.httpService.put(updateUrl, body, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });
  }

  async login(params: AuthLoginParams): Promise<AuthLoginResponse> {
    const baseUrl = this.envConfigService.getAuthServiceBaseUrl();
    const clientId = this.envConfigService.getAuthServiceClientId();
    const url = `${baseUrl}/realms/nway/protocol/openid-connect/token`;

    const body = new URLSearchParams({
      grant_type: 'password',
      client_id: clientId,
      username: params.login,
      password: params.password,
    });

    const response = await this.httpService.post<KeycloackLoginResponse>(
      url,
      body,
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      },
    );

    return {
      accessToken: response.data.access_token,
      refreshToken: response.data.refresh_token,
    };
  }

  async refresh(refreshToken: string): Promise<AuthLoginResponse> {
    const baseUrl = this.envConfigService.getAuthServiceBaseUrl();
    const clientId = this.envConfigService.getAuthServiceClientId();
    const url = `${baseUrl}/realms/nway/protocol/openid-connect/token`;

    const body = new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: clientId,
      refresh_token: refreshToken,
    });

    const response = await this.httpService.post<KeycloackLoginResponse>(
      url,
      body,
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      },
    );

    return {
      accessToken: response.data.access_token,
      refreshToken: response.data.refresh_token,
    };
  }

  async generateEmailVerificationCode(): Promise<string> {
    const characters = '0123456789';
    const length = 6;
    const bytes = randomBytes(length);
    let result = '';
    for (const byte of bytes) {
      result += characters[byte % characters.length];
    }
    return result;
  }

  private async findUserByEmail(
    email: string,
    accessToken: string,
  ): Promise<{ userId: string }> {
    const baseUrl = this.envConfigService.getAuthServiceBaseUrl();
    const url = `${baseUrl}/admin/realms/nway/users?email=${encodeURIComponent(email)}&exact=true`;

    const user = await this.httpService.get<{ id: string }[]>(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });

    if (!user) {
      throw new NotFoundError('USER_NOT_FOUND');
    }

    const userId = user.data[0].id;

    return {
      userId,
    };
  }

  async deleteAuthUser(email: string): Promise<void> {
    const { accessToken } = await this.login({
      login: this.envConfigService.getPlatformAdminUserLogin(),
      password: this.envConfigService.getPlatformAdminUserPassword(),
    });

    const { userId } = await this.findUserByEmail(email, accessToken);

    const baseUrl = this.envConfigService.getAuthServiceBaseUrl();
    const deleteUrl = `${baseUrl}/admin/realms/nway/users/${userId}`;

    await this.httpService.delete(deleteUrl, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });
  }
}
