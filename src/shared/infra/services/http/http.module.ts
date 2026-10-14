import { Providers } from '@/shared/application/constants/providers';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import {
  HttpModule as HttpNestjsModule,
  HttpService as HttpNestjsService,
} from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { HttpNestjsAxiosService } from './nestjs-axios/http-nestjs-axios.service';

@Module({
  imports: [
    // Without a timeout a hung Keycloak/ReceitaWS/AwesomeAPI call would hold the
    // request (and any open DB transaction) indefinitely.
    HttpNestjsModule.registerAsync({
      inject: [Providers.ENV_CONFIG_SERVICE],
      useFactory: (envConfigService: EnvConfigService) => ({
        timeout: envConfigService.getExternalHttpTimeoutMs(),
      }),
    }),
  ],
  providers: [
    {
      provide: Providers.HTTP_SERVICE,
      useFactory: (httpService: HttpNestjsService) => {
        return new HttpNestjsAxiosService(httpService);
      },
      inject: [HttpNestjsService],
    },
  ],
  exports: [Providers.HTTP_SERVICE],
})
export class HttpModule {}
