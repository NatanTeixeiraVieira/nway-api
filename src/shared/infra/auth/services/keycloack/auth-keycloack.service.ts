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
    // Realm e clientId fixos por instância: 'establishment' | 'customer'.
    // Não são dado de request, são configuração — por isso vivem aqui e não nos métodos.
    private readonly realm: string,
    private readonly clientId: string,
  ) {}

  async createAuthUser(user: CreateAuthUserParams): Promise<void> {
    const { accessToken } = await this.login({
      login: this.envConfigService.getPlatformAdminUserLogin(),
      password: this.envConfigService.getPlatformAdminUserPassword(),
    });

    const baseUrl = this.envConfigService.getAuthServiceBaseUrl();
    const url = `${baseUrl}/admin/realms/${this.realm}/users`;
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
    const updateUrl = `${baseUrl}/admin/realms/${this.realm}/users/${userId}`;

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
    const updateUrl = `${baseUrl}/admin/realms/${this.realm}/users/${userId}`;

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

    const updateUrl = `${baseUrl}/admin/realms/${this.realm}/users/${userId}`;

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

  async resetPassword(email: string, password: string): Promise<void> {
    const { accessToken } = await this.login({
      login: this.envConfigService.getPlatformAdminUserLogin(),
      password: this.envConfigService.getPlatformAdminUserPassword(),
    });

    const { userId } = await this.findUserByEmail(email, accessToken);

    const baseUrl = this.envConfigService.getAuthServiceBaseUrl();
    const url = `${baseUrl}/admin/realms/${this.realm}/users/${userId}/reset-password`;

    await this.httpService.put(
      url,
      { type: 'password', value: password, temporary: false },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      },
    );
  }

  async activateAuthUser(email: string): Promise<void> {
    const baseUrl = this.envConfigService.getAuthServiceBaseUrl();

    const { accessToken } = await this.login({
      login: this.envConfigService.getPlatformAdminUserLogin(),
      password: this.envConfigService.getPlatformAdminUserPassword(),
    });

    const { userId } = await this.findUserByEmail(email, accessToken);

    const updateUrl = `${baseUrl}/admin/realms/${this.realm}/users/${userId}`;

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
    const url = `${baseUrl}/realms/${this.realm}/protocol/openid-connect/token`;

    const body = new URLSearchParams({
      grant_type: 'password',
      client_id: this.clientId,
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
    const url = `${baseUrl}/realms/${this.realm}/protocol/openid-connect/token`;

    const body = new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: this.clientId,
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

  async endSession(refreshToken: string): Promise<void> {
    const baseUrl = this.envConfigService.getAuthServiceBaseUrl();
    const url = `${baseUrl}/realms/${this.realm}/protocol/openid-connect/logout`;

    const body = new URLSearchParams({
      client_id: this.clientId,
      refresh_token: refreshToken,
    });

    await this.httpService.post(url, body, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
  }

  async generateEmailVerificationCode(): Promise<string> {
    const characters = '0123456789';
    const length = 6;

    // Rejection sampling rather than `byte % 10`: 256 is not a multiple of
    // 10, so the modulo would make digits 0-5 measurably likelier than 6-9.
    // Bytes at or above the largest multiple of 10 are discarded instead.
    const limit = Math.floor(256 / characters.length) * characters.length;

    let result = '';

    while (result.length < length) {
      for (const byte of randomBytes(length)) {
        if (byte >= limit) continue;

        result += characters[byte % characters.length];

        if (result.length === length) break;
      }
    }

    return result;
  }

  private async findUserByEmail(
    email: string,
    accessToken: string,
  ): Promise<{ userId: string }> {
    const baseUrl = this.envConfigService.getAuthServiceBaseUrl();
    const url = `${baseUrl}/admin/realms/${this.realm}/users?email=${encodeURIComponent(email)}&exact=true`;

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
    const deleteUrl = `${baseUrl}/admin/realms/${this.realm}/users/${userId}`;

    await this.httpService.delete(deleteUrl, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });
  }

  async sendVerificationEmail(
    email: string,
    options?: { redirectUri?: string; lifespan?: number },
  ): Promise<void> {
    const { accessToken } = await this.login({
      login: this.envConfigService.getPlatformAdminUserLogin(),
      password: this.envConfigService.getPlatformAdminUserPassword(),
    });

    const { userId } = await this.findUserByEmail(email, accessToken);

    const baseUrl = this.envConfigService.getAuthServiceBaseUrl();

    const queryParams = new URLSearchParams({ client_id: this.clientId });

    // if (options?.redirectUri) {
    //   queryParams.append('redirect_uri', options.redirectUri);
    // }

    if (options?.lifespan) {
      queryParams.append('lifespan', options.lifespan.toString());
    }

    const url = `${baseUrl}/admin/realms/${this.realm}/users/${userId}/send-verify-email?${queryParams.toString()}`;

    await this.httpService.put(url, undefined, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });
  }
}
