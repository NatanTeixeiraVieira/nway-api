export type NodeEnv = 'production' | 'development' | 'test';

export interface EnvConfigService {
  getPort(): number;
  getNodeEnv(): NodeEnv;
  getCnpjApiBaseUrl(): string;
  getPostalCodeApiBaseUrl(): string;
}
