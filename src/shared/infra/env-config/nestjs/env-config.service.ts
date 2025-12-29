import {
  EnvConfigService,
  NodeEnv,
} from '@/shared/application/env-config/env-config.service';
import { ConfigService } from '@nestjs/config';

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
}
