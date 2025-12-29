import { DatabaseModule } from '@/shared/infra/database/database.module';
import { EnvConfigModule } from '@/shared/infra/env-config/env-config.module';
import { CnpjServiceModule } from '@/shared/infra/services/cnpj/cnpj-service.module';
import { HttpModule } from '@/shared/infra/services/http/http.module';
import { MailServiceModule } from '@/shared/infra/services/mail/mail-service.module';
import { PostalCodeModule } from '@/shared/infra/services/postal-code/postal-code.module';
import { Module } from '@nestjs/common';

@Module({
  imports: [
    HttpModule,
    EnvConfigModule,
    CnpjServiceModule,
    PostalCodeModule,
    MailServiceModule,
    DatabaseModule,
  ],
})
export class AppModule {}
