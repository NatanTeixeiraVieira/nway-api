import { CollaboratorProviders } from '@/core/establishment/collaborator/application/constants/providers';
import { ActivateCollaboratorAdminService } from '@/core/establishment/collaborator/application/services/activate-collaborator.service';
import { RegisterCollaboratorService } from '@/core/establishment/collaborator/application/services/register-collaborator.service';
import { CollaboratorModule } from '@/core/establishment/collaborator/infra/collaborator.module';
import { EstablishmentProviders } from '@/core/establishment/company/application/constants/providers';
import { PublishEstablishmentRegisteredInQueueHandler } from '@/core/establishment/company/application/handlers/publish-establishment-registered-in-queue.handler';
import { EstablishmentOutputMapper } from '@/core/establishment/company/application/outputs/establishment.output';
import { EstablishmentQuery } from '@/core/establishment/company/application/queries/establishment.query';
import { ActivateEstablishmentService } from '@/core/establishment/company/application/services/activate-establishment.service';
import { RegisterEstablishmentUseCase } from '@/core/establishment/company/application/usecases/register/register-establishment.usecase';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { EstablishmentController } from '@/core/establishment/company/infra/controllers/establishment.controller';
import { EstablishmentTypeOrmQuery } from '@/core/establishment/company/infra/database/typeorm/queries/establishment.query';
import { EstablishmentTypeOrmRepository } from '@/core/establishment/company/infra/database/typeorm/repositories/establishment-typeorm.repository';
import { EstablishmentThemeSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment-theme.schema';
import { EstablishmentSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment.schema';
import { FontSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/font.schema';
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
    TypeOrmModule.forFeature([
      EstablishmentSchema,
      FontSchema,
      EstablishmentThemeSchema,
    ]),
    DatabaseModule,
    PostalCodeModule,
    CnpjModule,
    EventsModule,
    CollaboratorModule,
  ],
  controllers: [EstablishmentController],
  providers: [
    EstablishmentOutputMapper,
    PublishEstablishmentRegisteredInQueueHandler,
    {
      provide: EstablishmentProviders.ACTIVATE_ESTABLISHMENT_SERVICE,
      useFactory: (
        uow: UnitOfWork,
        establishmentRepository: EstablishmentRepository,
        activateCollaboratorService: ActivateCollaboratorAdminService,
      ) => {
        return new ActivateEstablishmentService(
          uow,
          establishmentRepository,
          activateCollaboratorService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        EstablishmentProviders.ESTABLISHMENT_REPOSITORY,
        CollaboratorProviders.ACTIVATE_COLLABORATOR_ADMIN_SERVICE,
      ],
    },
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
        registerCollaboratorService: RegisterCollaboratorService,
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
          registerCollaboratorService,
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
        CollaboratorProviders.REGISTER_COLLABORATOR_SERVICE,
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
  ],
  exports: [
    EstablishmentProviders.ACTIVATE_ESTABLISHMENT_SERVICE,
    EstablishmentProviders.ESTABLISHMENT_REPOSITORY,
  ],
})
export class EstablishmentModule {}
