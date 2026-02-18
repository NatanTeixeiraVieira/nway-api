import { Providers } from '@/shared/application/constants/providers';
import { EnvConfigNestjsService } from '@/shared/infra/env-config/nestjs/env-config-nestjs.service';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { EnvConfigModule } from '../../../env-config.module';

describe('EnvConfigService unit tests', () => {
  let sut: EnvConfigNestjsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [EnvConfigModule.forRoot()],
      providers: [
        {
          provide: Providers.ENV_CONFIG_SERVICE,
          useFactory: (configService: ConfigService) => {
            return new EnvConfigNestjsService(configService);
          },
          inject: [ConfigService],
        },
      ],
    }).compile();

    sut = module.get<EnvConfigNestjsService>(Providers.ENV_CONFIG_SERVICE);

    process.env.STRIPE_PLAN_PRICE_ID = 'price_123asdf';
    process.env.STRIPE_SECRET_KEY = 'sk_test_123asdf';
    process.env.STRIPE_WEBHOOK_SECRET = 'whsec_123asdf';
  });

  it('should return the variable PORT', () => {
    expect(sut.getPort()).toBe(3334);
  });

  it('should return the variable CNPJ_API_BASE_URL', () => {
    expect(sut.getCnpjApiBaseUrl()).toBe('https://receitaws.com.br/v1/cnpj');
  });

  it('should return the variable NODE_ENV', () => {
    expect(sut.getNodeEnv()).toBe('test');
  });

  it('should return the variable POSTAL_CODE_API_BASE_URL', () => {
    expect(sut.getPostalCodeApiBaseUrl()).toBe(
      'https://cep.awesomeapi.com.br/json',
    );
  });

  it('should return the variable APPLICATION_MAIL_USER', () => {
    expect(sut.getApplicationMailUser()).toBe('test_mail_user');
  });

  it('should return the variable APPLICATION_MAIL_HOST', () => {
    expect(sut.getApplicationMailHost()).toBe('smtp.gmail.com');
  });

  it('should return the variable APPLICATION_MAIL_PASSWORD', () => {
    expect(sut.getApplicationMailPassword()).toBe('test_mail_password');
  });

  it('should return the variable APPLICATION_MAIL_PORT', () => {
    expect(sut.getApplicationMailPort()).toBe(465);
  });

  it('should return the variable RABBITMQ_USER', () => {
    expect(sut.getRabbitMQUser()).toBe('admin');
  });

  it('should return the variable RABBITMQ_PASSWORD', () => {
    expect(sut.getRabbitMQPassword()).toBe('admin');
  });

  it('should return the variable RABBITMQ_URI', () => {
    expect(sut.getRabbitMQUri()).toBe('amqp://admin:admin@localhost:5672');
  });

  it('should return the variable DB_HOST', () => {
    expect(sut.getDbHost()).toBe('localhost');
  });

  it('should return the variable DB_PORT', () => {
    expect(sut.getDbPort()).toBe(5432);
  });

  it('should return the variable DB_NAME', () => {
    expect(sut.getDbName()).toBe('nway_db');
  });

  it('should return the variable DB_LOGS', () => {
    expect(sut.getDbLogs()).toBeTruthy();
  });

  it('should return the variable DB_USERNAME', () => {
    expect(sut.getDbUsername()).toBe('postgres');
  });

  it('should return the variable DB_PASSWORD', () => {
    expect(sut.getDbPassword()).toBe('root');
  });

  it('should return the variable DB_SCHEMA', () => {
    expect(sut.getDbSchema()).toBe('test');
  });

  it('should return the variable KEYCLOACK_URL', () => {
    expect(sut.getAuthServiceBaseUrl()).toBe('https://keycloak-test.com');
  });

  it('should return the variable KEYCLOACK_CLIENT_ID', () => {
    expect(sut.getAuthServiceClientId()).toBe('test-client-id');
  });

  it('should return the variable JWT_PRIVATE_KEY', () => {
    expect(sut.getJwtPrivateKey()).toBe('test-jwt-private-key');
  });

  it('should return the variable JWT_PUBLIC_KEY', () => {
    const key = sut.getJwtPublicKey();
    expect(key.startsWith('-----BEGIN PUBLIC KEY-----')).toBeTruthy();
    expect(key.endsWith('-----END PUBLIC KEY-----')).toBeTruthy();
  });

  it('should return the variable KEYCLOACK_ADMIN_USER_LOGIN', () => {
    expect(sut.getPlatformAdminUserLogin()).toBe('test@gmail.com');
  });

  it('should return the variable KEYCLOACK_ADMIN_USER_PASSWORD', () => {
    expect(sut.getPlatformAdminUserPassword()).toBe('passwordTest');
  });

  it('should return the variable ORIGIN', () => {
    expect(sut.getOrigin()).toBe('http://localhost:3000');
  });

  it('should return the variable ALLOWED_METHODS', () => {
    expect(sut.getAllowedMethods()).toBe('GET,POST,PUT,DELETE');
  });

  it('should return the variable COOKIES_SECRET', () => {
    expect(sut.getCookiesSecret()).toBe('test_cookies_secret');
  });

  it('should return the variable STRIPE_PLAN_PRICE_ID', () => {
    expect(sut.getPlanId()).toBe('price_123asdf');
  });

  it('should return the variable STRIPE_SECRET_KEY', () => {
    expect(sut.getPaymentGatewaySecret()).toBe('sk_test_123asdf');
  });

  it('should return the variable STRIPE_WEBHOOK_SECRET', () => {
    expect(sut.getPaymentGatewayWebhookSecret()).toBe('whsec_123asdf');
  });
});
