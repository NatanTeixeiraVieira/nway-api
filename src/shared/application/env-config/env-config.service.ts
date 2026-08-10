export type NodeEnv = 'production' | 'development' | 'test';

export interface EnvConfigService {
  getPort(): number;
  getNodeEnv(): NodeEnv;
  getCnpjApiBaseUrl(): string;
  getPostalCodeApiBaseUrl(): string;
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
  getRabbitMQUri(): string;
  getRabbitMQUser(): string;
  getRabbitMQPassword(): string;
  getEstablishmentJwtPublicKey(): string;
  getCustomerJwtPublicKey(): string;
  getAuthServiceBaseUrl(): string;
  getAuthServiceCustomerClientId(): string;
  getAuthServiceEstablishmentClientId(): string;
  getPlatformAdminUserLogin(): string;
  getPlatformAdminUserPassword(): string;
  getOrigin(): string;
  getAllowedMethods(): string;
  getCookiesSecret(): string;
  getEstablishmentAccessTokenExpiresIn(): number;
  getEstablishmentRefreshTokenExpiresIn(): number;
  getCustomerAccessTokenExpiresIn(): number;
  getCustomerRefreshTokenExpiresIn(): number;
  getSupabaseSecretKey(): string;
  getSupabaseUrl(): string;
  getMongoUri(): string;

  /**
   * Only should be used in test environment.
   * Do not use the true private key in the application.
   */
  getJwtPrivateKey(): string;

  getPlanId(): string;
  getPaymentGatewaySecret(): string;
  getPaymentGatewayWebhookSecret(): string;
}
