import { DatabaseModule } from '@/shared/infra/database/database.module';
import { EnvConfigModule } from '@/shared/infra/env-config/env-config.module';
import { EventsModule } from '@/shared/infra/events/events.module';
import { CnpjModule } from '@/shared/infra/services/cnpj/cnpj-service.module';
import { HttpModule } from '@/shared/infra/services/http/http.module';
import { MailServiceModule } from '@/shared/infra/services/mail/mail-service.module';
import { PostalCodeModule } from '@/shared/infra/services/postal-code/postal-code.module';
import { Module } from '@nestjs/common';
import { EstablishmentModule } from './core/establishment/infra/establishment.module';

@Module({
  imports: [
    HttpModule,
    EnvConfigModule,
    CnpjModule,
    PostalCodeModule,
    MailServiceModule,
    DatabaseModule,
    EstablishmentModule,
    EventsModule,
  ],
})
export class AppModule {}
