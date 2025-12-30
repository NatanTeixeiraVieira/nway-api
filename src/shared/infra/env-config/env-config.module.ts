import { Providers } from '@/shared/application/constants/providers';
import { DynamicModule, Global, Module } from '@nestjs/common';
import {
  ConfigModule,
  ConfigModuleOptions,
  ConfigService as NestConfigService,
} from '@nestjs/config';
import { EnvConfigNestjsService } from './nestjs/env-config-nestjs.service';

export const ConfigService = NestConfigService;
export class EnvConfigServiceFactory {
  static create(configService: NestConfigService) {
    return new EnvConfigNestjsService(configService);
  }
}

@Global()
@Module({
  imports: [ConfigModule, EnvConfigModule],
  providers: [
    {
      provide: Providers.ENV_CONFIG_SERVICE,
      useFactory: EnvConfigServiceFactory.create,
      inject: [NestConfigService],
    },
  ],
  exports: [Providers.ENV_CONFIG_SERVICE],
})
export class EnvConfigModule extends ConfigModule {
  static forRoot(options: ConfigModuleOptions = {}): Promise<DynamicModule> {
    return ConfigModule.forRoot({
      isGlobal: true,
      ...options,
    });
  }
}
