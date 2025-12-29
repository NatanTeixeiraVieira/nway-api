import { Providers } from '@/shared/application/constants/providers';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { EnvConfigModule } from '../../../env-config.module';
import { EnvConfigService } from '../../env-config.service';

describe('EnvConfigService unit tests', () => {
  let sut: EnvConfigService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [EnvConfigModule.forRoot()],
      providers: [
        {
          provide: Providers.ENV_CONFIG_SERVICE,
          useFactory: (configService: ConfigService) => {
            return new EnvConfigService(configService);
          },
          inject: [ConfigService],
        },
      ],
    }).compile();

    sut = module.get<EnvConfigService>(Providers.ENV_CONFIG_SERVICE);
  });

  it('should return the variable PORT', () => {
    expect(sut.getPort()).toBe(3334);
  });

  it('should return the variable CNPJ_API_BASE_URL', () => {
    expect(sut.getCnpjApiBaseUrl()).toBe(
      'https://cnpj-api-test.com.br/v1/cnpj',
    );
  });

  it('should return the variable NODE_ENV', () => {
    expect(sut.getNodeEnv()).toBe('test');
  });
});
