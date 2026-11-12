import {
  EnvConfigService,
  NodeEnv,
} from '@/shared/application/env-config/env-config.service';
import { ConfigService } from '@nestjs/config';

const DEFAULT_EXTERNAL_HTTP_TIMEOUT_MS = 5000;
const DEFAULT_DB_POOL_MAX = 10;

export class EnvConfigNestjsService implements EnvConfigService {
  constructor(private readonly configService: ConfigService) {}

  getCnpjApiBaseUrl(): string {
    return this.configService.get<string>('CNPJ_API_BASE_URL') as string;
  }

  getPort(): number {
    return +(this.configService.get<string>('PORT') as string);
  }

  getNodeEnv(): NodeEnv {
    return this.configService.get<NodeEnv>('NODE_ENV') as NodeEnv;
  }

  getPostalCodeApiBaseUrl(): string {
    return this.configService.get<string>('POSTAL_CODE_API_BASE_URL') as string;
  }

  getPostalCodeApiKey(): string | null {
    return this.configService.get<string | null>('POSTAL_CODE_API_KEY') as
      | string
      | null;
  }

  getApplicationMailHost(): string {
    return this.configService.get<string>('APPLICATION_MAIL_HOST') as string;
  }

  getApplicationMailUser(): string {
    return this.configService.get<string>('APPLICATION_MAIL_USER') as string;
  }

  getApplicationMailPort(): number {
    return Number(this.configService.get<string>('APPLICATION_MAIL_PORT'));
  }

  getApplicationMailPassword(): string {
    return this.configService.get<string>(
      'APPLICATION_MAIL_PASSWORD',
    ) as string;
  }

  getDbHost(): string {
    return this.configService.get<string>('DB_HOST') as string;
  }

  getDbPort(): number {
    return Number(this.configService.get<string>('DB_PORT') as string);
  }

  getDbName(): string {
    return this.configService.get<string>('DB_NAME') as string;
  }

  getDbLogs(): boolean {
    return (this.configService.get<string>('DB_LOGS') as string) === 'true';
  }

  getDbSsl(): boolean {
    return this.configService.get<string>('DB_SSL') === 'true';
  }

  getDbSslCaPath(): string | undefined {
    return this.configService.get<string>('DB_SSL_CA_PATH') || undefined;
  }

  getDbPoolMax(): number {
    const poolMax = Number(this.configService.get<string>('DB_POOL_MAX'));

    return Number.isInteger(poolMax) && poolMax > 0
      ? poolMax
      : DEFAULT_DB_POOL_MAX;
  }

  getDbUsername(): string {
    return this.configService.get<string>('DB_USERNAME') as string;
  }

  getDbPassword(): string {
    return this.configService.get<string>('DB_PASSWORD') as string;
  }

  getDbSchema(): string {
    return this.configService.get<string>('DB_SCHEMA') as string;
  }

  getRabbitMQUri(): string {
    return this.configService.get<string>('RABBITMQ_URI') as string;
  }

  getRabbitMQUser(): string {
    return this.configService.get<string>('RABBITMQ_USER') as string;
  }

  getRabbitMQPassword(): string {
    return this.configService.get<string>('RABBITMQ_PASSWORD') as string;
  }

  getAuthServiceBaseUrl(): string {
    return this.configService.get<string>('KEYCLOACK_URL') as string;
  }

  getAuthServiceCustomerClientId(): string {
    return this.configService.get<string>(
      'KEYCLOACK_CUSTOMER_CLIENT_ID',
    ) as string;
  }

  getAuthServiceEstablishmentClientId(): string {
    return this.configService.get<string>(
      'KEYCLOACK_ESTABLISHMENT_CLIENT_ID',
    ) as string;
  }

  getAuthServiceSuperAdminClientId(): string {
    return this.configService.get<string>(
      'KEYCLOACK_SUPER_ADMIN_CLIENT_ID',
    ) as string;
  }

  getJwtPrivateKey(): string {
    return this.configService.get<string>('JWT_PRIVATE_KEY') as string;
  }

  getEstablishmentJwtPublicKey(): string {
    return this.configService.get<string>(
      'ESTABLISHMENT_JWT_PUBLIC_KEY',
    ) as string;
  }

  getCustomerJwtPublicKey(): string {
    return this.configService.get<string>('CUSTOMER_JWT_PUBLIC_KEY') as string;
  }

  getSuperAdminJwtPublicKey(): string {
    return this.configService.get<string>(
      'SUPER_ADMIN_JWT_PUBLIC_KEY',
    ) as string;
  }

  getPlatformAdminUserLogin(): string {
    return this.configService.get<string>(
      'KEYCLOACK_ADMIN_USER_LOGIN',
    ) as string;
  }

  getPlatformAdminUserPassword(): string {
    return this.configService.get<string>(
      'KEYCLOACK_ADMIN_USER_PASSWORD',
    ) as string;
  }

  getOrigin(): string {
    return this.configService.get<string>('ORIGIN') as string;
  }

  getAllowedMethods(): string {
    return this.configService.get<string>('ALLOWED_METHODS') as string;
  }

  getPaymentGatewaySecret(): string {
    return this.configService.get<string>('STRIPE_SECRET_KEY') as string;
  }

  getPlanId(): string {
    return this.configService.get<string>('STRIPE_PLAN_PRICE_ID') as string;
  }

  getPaymentGatewayWebhookSecret(): string {
    return this.configService.get<string>('STRIPE_WEBHOOK_SECRET') as string;
  }

  getCookiesSecret(): string {
    return this.configService.get<string>('COOKIES_SECRET') as string;
  }

  getCookiesDomain(): string | undefined {
    return this.configService.get<string>('COOKIES_DOMAIN') || undefined;
  }

  getEstablishmentAccessTokenExpiresIn(): number {
    return Number(
      this.configService.get<string>(
        'ESTABLISHMENT_ACCESS_TOKEN_EXPIRES_IN',
      ) as string,
    );
  }

  getEstablishmentRefreshTokenExpiresIn(): number {
    return Number(
      this.configService.get<string>(
        'ESTABLISHMENT_REFRESH_TOKEN_EXPIRES_IN',
      ) as string,
    );
  }

  getCustomerAccessTokenExpiresIn(): number {
    return Number(
      this.configService.get<string>(
        'CUSTOMER_ACCESS_TOKEN_EXPIRES_IN',
      ) as string,
    );
  }

  getCustomerRefreshTokenExpiresIn(): number {
    return Number(
      this.configService.get<string>(
        'CUSTOMER_REFRESH_TOKEN_EXPIRES_IN',
      ) as string,
    );
  }

  getSuperAdminAccessTokenExpiresIn(): number {
    return Number(
      this.configService.get<string>(
        'SUPER_ADMIN_ACCESS_TOKEN_EXPIRES_IN',
      ) as string,
    );
  }

  getSuperAdminRefreshTokenExpiresIn(): number {
    return Number(
      this.configService.get<string>(
        'SUPER_ADMIN_REFRESH_TOKEN_EXPIRES_IN',
      ) as string,
    );
  }

  getSupabaseSecretKey(): string {
    return this.configService.get<string>('SUPABASE_SECRET_KEY') as string;
  }

  getSupabaseUrl(): string {
    return this.configService.get<string>('SUPABASE_URL') as string;
  }

  getMongoUri(): string {
    return this.configService.get<string>('MONGO_URI') as string;
  }

  getExternalHttpTimeoutMs(): number {
    const timeout = Number(
      this.configService.get<string>('EXTERNAL_HTTP_TIMEOUT_MS'),
    );

    return Number.isFinite(timeout) && timeout > 0
      ? timeout
      : DEFAULT_EXTERNAL_HTTP_TIMEOUT_MS;
  }
}
