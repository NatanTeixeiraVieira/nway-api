import { Providers } from '@/shared/application/constants/providers';
import { DynamicModule, Global, Module } from '@nestjs/common';
import {
  ConfigModule,
  ConfigModuleOptions,
  ConfigService,
} from '@nestjs/config';
import { EnvConfigNestjsService } from './nestjs/env-config.service';

@Global()
@Module({
  imports: [ConfigModule, EnvConfigModule],
  providers: [
    {
      provide: Providers.ENV_CONFIG_SERVICE,
      useFactory: (configService: ConfigService) => {
        return new EnvConfigNestjsService(configService);
      },
      inject: [ConfigService],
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
