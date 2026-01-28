import { Providers } from '@/shared/application/constants/providers';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { DatabaseModule } from '@/shared/infra/database/database.module';
import { EnvConfigModule } from '@/shared/infra/env-config/env-config.module';
import { EventsModule } from '@/shared/infra/events/events.module';
import { CnpjModule } from '@/shared/infra/services/cnpj/cnpj-service.module';
import { HttpModule } from '@/shared/infra/services/http/http.module';
import { MailServiceModule } from '@/shared/infra/services/mail/mail.module';
import { PostalCodeModule } from '@/shared/infra/services/postal-code/postal-code.module';
import { RabbitMQModule } from '@golevelup/nestjs-rabbitmq';
import { Module } from '@nestjs/common';
import { CollaboratorModule } from './core/establishment/collaborator/infra/collaborator.module';
import { EstablishmentModule } from './core/establishment/company/infra/establishment.module';
import { RoleModule } from './core/establishment/role/infra/role.module';
import { ReferenceModule } from './core/reference/infra/reference.module';
import { AuthModule } from './shared/infra/auth/auth.module';

@Module({
  imports: [
    ReferenceModule,
    RoleModule,
    HttpModule,
    EnvConfigModule,
    CnpjModule,
    PostalCodeModule,
    MailServiceModule,
    DatabaseModule,
    EstablishmentModule,
    EventsModule,
    RabbitMQModule.forRootAsync({
      useFactory: (envConfigService: EnvConfigService) => ({
        uri: envConfigService.getRabbitMQUri(),
      }),
      inject: [Providers.ENV_CONFIG_SERVICE],
    }),
    CollaboratorModule,
    AuthModule,
  ],
})
export class AppModule {}
