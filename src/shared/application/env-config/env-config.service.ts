export type NodeEnv = 'production' | 'development' | 'test';

export interface EnvConfigService {
  getPort(): number;
  getNodeEnv(): NodeEnv;
  getCnpjApiBaseUrl(): string;
  getPostalCodeApiBaseUrl(): string;
  getPostalCodeApiKey(): string | null;
  getApplicationMailUser(): string;
  getApplicationMailPassword(): string;
  getApplicationMailHost(): string;
  getApplicationMailPort(): number;
  getDbHost(): string;
  getDbPort(): number;
  getDbName(): string;
  getDbUsername(): string;
  getDbPassword(): string;
  getDbSchema(): string;
  getDbLogs(): boolean;
  getDbSsl(): boolean;
  getDbSslCaPath(): string | undefined;
  getDbPoolMax(): number;
  getRabbitMQUri(): string;
  getRabbitMQUser(): string;
  getRabbitMQPassword(): string;
  getEstablishmentJwtPublicKey(): string;
  getCustomerJwtPublicKey(): string;
  getSuperAdminJwtPublicKey(): string;
  getAuthServiceBaseUrl(): string;
  getAuthServiceCustomerClientId(): string;
  getAuthServiceEstablishmentClientId(): string;
  getAuthServiceSuperAdminClientId(): string;
  getPlatformAdminUserLogin(): string;
  getPlatformAdminUserPassword(): string;
  getOrigin(): string;
  getAllowedMethods(): string;
  getCookiesSecret(): string;
  getCookiesDomain(): string | undefined;
  getEstablishmentAccessTokenExpiresIn(): number;
  getEstablishmentRefreshTokenExpiresIn(): number;
  getCustomerAccessTokenExpiresIn(): number;
  getCustomerRefreshTokenExpiresIn(): number;
  getSuperAdminAccessTokenExpiresIn(): number;
  getSuperAdminRefreshTokenExpiresIn(): number;
  getSupabaseSecretKey(): string;
  getSupabaseUrl(): string;
  getMongoUri(): string;
  getExternalHttpTimeoutMs(): number;

  /**
   * Only should be used in test environment.
   * Do not use the true private key in the application.
   */
  getJwtPrivateKey(): string;

  getPlanId(): string;
  getPaymentGatewaySecret(): string;
  getPaymentGatewayWebhookSecret(): string;
}
