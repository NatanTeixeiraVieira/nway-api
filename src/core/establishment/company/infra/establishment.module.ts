import { EstablishmentProviders } from '@/core/establishment/application/constants/providers';
import { PublishEstablishmentRegisteredInQueueHandler } from '@/core/establishment/application/handlers/publish-establishment-registered-in-queue.handler';
import { EstablishmentOutputMapper } from '@/core/establishment/application/outputs/establishment.output';
import { EstablishmentQuery } from '@/core/establishment/application/queries/establishment.query';
import { RegisterCredentialsService } from '@/core/establishment/application/services/register-credentials.service';
import { RegisterEstablishmentUseCase } from '@/core/establishment/application/usecases/register/register-establishment.usecase';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { EstablishmentController } from '@/core/establishment/company/infra/controllers/establishment.controller';
import { EstablishmentTypeOrmQuery } from '@/core/establishment/company/infra/database/typeorm/queries/establishment.query';
import { EstablishmentTypeOrmRepository } from '@/core/establishment/company/infra/database/typeorm/repositories/establishment-typeorm.repository';
import { EstablishmentSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment.schema';
import { FontSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/font.schema';
import { RegisterCredentialsAuthBCService } from '@/core/establishment/company/infra/services/auth-bc/register-credentials-auth-bc.service';
import { Providers } from '@/shared/application/constants/providers';
import { CityQuery } from '@/shared/application/queries/city.query';
import { PlanQuery } from '@/shared/application/queries/plan.query';
import { CnpjService } from '@/shared/application/services/cnpj.service';
import { PostalCodeService } from '@/shared/application/services/postal-code.service';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { DatabaseModule } from '@/shared/infra/database/database.module';
import { EventsModule } from '@/shared/infra/events/events.module';
import { CnpjModule } from '@/shared/infra/services/cnpj/cnpj-service.module';
import { PostalCodeModule } from '@/shared/infra/services/postal-code/postal-code.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forFeature([EstablishmentSchema, FontSchema]),
    DatabaseModule,
    PostalCodeModule,
    CnpjModule,
    EventsModule,
  ],
  controllers: [EstablishmentController],
  providers: [
    EstablishmentOutputMapper,
    PublishEstablishmentRegisteredInQueueHandler,
    {
      provide: RegisterEstablishmentUseCase,
      useFactory: (
        uow: UnitOfWork,
        establishmentQuery: EstablishmentQuery,
        planQuery: PlanQuery,
        cityQuery: CityQuery,
        establishmentRepository: EstablishmentRepository,
        postalCodeService: PostalCodeService,
        establishmentOutputMapper: EstablishmentOutputMapper,
        cnpjService: CnpjService,
        registerCredentialsService: RegisterCredentialsService,
      ) => {
        return new RegisterEstablishmentUseCase(
          uow,
          establishmentQuery,
          planQuery,
          cityQuery,
          establishmentRepository,
          postalCodeService,
          establishmentOutputMapper,
          cnpjService,
          registerCredentialsService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        EstablishmentProviders.ESTABLISHMENT_QUERY,
        Providers.PLAN_QUERY,
        Providers.CITY_QUERY,
        EstablishmentProviders.ESTABLISHMENT_REPOSITORY,
        Providers.POSTAL_CODE_SERVICE,
        EstablishmentOutputMapper,
        Providers.CNPJ_SERVICE,
        EstablishmentProviders.REGISTER_CREDENTIALS_SERVICE,
      ],
    },
    {
      provide: EstablishmentProviders.ESTABLISHMENT_REPOSITORY,
      useClass: EstablishmentTypeOrmRepository,
    },
    {
      provide: EstablishmentProviders.ESTABLISHMENT_QUERY,
      useClass: EstablishmentTypeOrmQuery,
    },
    {
      provide: EstablishmentProviders.REGISTER_CREDENTIALS_SERVICE,
      useClass: RegisterCredentialsAuthBCService,
    },
  ],
})
export class EstablishmentModule {}
