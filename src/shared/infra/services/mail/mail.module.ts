import { Providers } from '@/shared/application/constants/providers';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { Module } from '@nestjs/common';
import { MailNodemailerService } from './nodemailer/mail-nodemailer.service';

@Module({
  providers: [
    {
      provide: Providers.MAIL_SERVICE,
      useFactory: (envConfigService: EnvConfigService) => {
        return new MailNodemailerService(envConfigService);
      },
      inject: [Providers.ENV_CONFIG_SERVICE],
    },
  ],
  exports: [Providers.MAIL_SERVICE],
})
export class MailServiceModule {}
