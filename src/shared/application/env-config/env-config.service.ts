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
}
