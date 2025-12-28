import { Providers } from '@/shared/application/constants/providers';
import {
  HttpModule as HttpNestjsModule,
  HttpService as HttpNestjsService,
} from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { HttpNestjsAxiosService } from './nestjs-axios/http-nestjs-axios.service';

@Module({
  imports: [HttpNestjsModule],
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
