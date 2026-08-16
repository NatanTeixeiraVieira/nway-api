import { CollaboratorProviders } from '@/core/establishment/collaborator/application/constants/providers';
import { CollaboratorRepository } from '@/core/establishment/collaborator/domain/repositories/collaborator.repository';
import { CollaboratorModule } from '@/core/establishment/collaborator/infra/collaborator.module';
import { EstablishmentProviders } from '@/core/establishment/company/application/constants/providers';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { EstablishmentModule } from '@/core/establishment/company/infra/establishment.module';
import { EstablishmentSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment.schema';
import { RoleProviders } from '@/core/establishment/role/application/constants/providers';
import { RoleRepository } from '@/core/establishment/role/domain/repositories/role.repository';
import { RoleModule } from '@/core/establishment/role/infra/role.module';
import { OrderProviders } from '@/core/order/order/application/constants/providers';
import { CancelOrdersBySuspensionService } from '@/core/order/order/application/services/cancel-orders-by-suspension.service';
import { OrderModule } from '@/core/order/order/infra/order.module';
import { SuperAdminEstablishmentProviders } from '@/core/super-admin/establishment/application/constants/providers';
import { SuperAdminEstablishmentQuery } from '@/core/super-admin/establishment/application/queries/super-admin-establishment.query';
import { FindEstablishmentAdminEmailService } from '@/core/super-admin/establishment/application/services/find-establishment-admin-email.service';
import { AutoExpireEstablishmentSuspensionsUseCase } from '@/core/super-admin/establishment/application/usecases/auto-expire-establishment-suspensions/auto-expire-establishment-suspensions.usecase';
import { FindEstablishmentDetailUseCase } from '@/core/super-admin/establishment/application/usecases/find-establishment-detail/find-establishment-detail.usecase';
import { ListEstablishmentsUseCase } from '@/core/super-admin/establishment/application/usecases/list-establishments/list-establishments.usecase';
import { RemoveEstablishmentSuspensionUseCase } from '@/core/super-admin/establishment/application/usecases/remove-establishment-suspension/remove-establishment-suspension.usecase';
import { SuspendEstablishmentUseCase } from '@/core/super-admin/establishment/application/usecases/suspend-establishment/suspend-establishment.usecase';
import { EstablishmentSuspensionRepository } from '@/core/super-admin/establishment/domain/repositories/establishment-suspension.repository';
import { SuperAdminEstablishmentController } from '@/core/super-admin/establishment/infra/controllers/super-admin-establishment.controller';
import { EstablishmentSuspensionTypeOrmRepository } from '@/core/super-admin/establishment/infra/database/typeorm/repositories/establishment-suspension-typeorm.repository';
import { EstablishmentSuspensionSchema } from '@/core/super-admin/establishment/infra/database/typeorm/schemas/establishment-suspension.schema';
import { SuperAdminEstablishmentTypeOrmQuery } from '@/core/super-admin/establishment/infra/database/typeorm/queries/super-admin-establishment.query';
import { ExpireEstablishmentSuspensionsJob } from '@/core/super-admin/establishment/infra/jobs/expire-establishment-suspensions.job';
import { Providers } from '@/shared/application/constants/providers';
import { MailService } from '@/shared/application/services/mail.service';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { DatabaseModule } from '@/shared/infra/database/database.module';
import { MailServiceModule } from '@/shared/infra/services/mail/mail.module';
import { Module } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      EstablishmentSchema,
      EstablishmentSuspensionSchema,
    ]),
    DatabaseModule,
    EstablishmentModule,
    CollaboratorModule,
    RoleModule,
    OrderModule,
    MailServiceModule,
  ],
  controllers: [SuperAdminEstablishmentController],
  providers: [
    {
      provide:
        SuperAdminEstablishmentProviders.ESTABLISHMENT_SUSPENSION_REPOSITORY,
      useClass: EstablishmentSuspensionTypeOrmRepository,
    },
    {
      provide: SuperAdminEstablishmentProviders.SUPER_ADMIN_ESTABLISHMENT_QUERY,
      useClass: SuperAdminEstablishmentTypeOrmQuery,
    },
    {
      provide:
        SuperAdminEstablishmentProviders.FIND_ESTABLISHMENT_ADMIN_EMAIL_SERVICE,
      useFactory: (
        roleRepository: RoleRepository,
        collaboratorRepository: CollaboratorRepository,
      ) => {
        return new FindEstablishmentAdminEmailService(
          roleRepository,
          collaboratorRepository,
        );
      },
      inject: [
        RoleProviders.ROLE_REPOSITORY,
        CollaboratorProviders.COLLABORATOR_REPOSITORY,
      ],
    },
    {
      provide: ListEstablishmentsUseCase,
      useFactory: (query: SuperAdminEstablishmentQuery) => {
        return new ListEstablishmentsUseCase(query);
      },
      inject: [
        SuperAdminEstablishmentProviders.SUPER_ADMIN_ESTABLISHMENT_QUERY,
      ],
    },
    {
      provide: FindEstablishmentDetailUseCase,
      useFactory: (query: SuperAdminEstablishmentQuery) => {
        return new FindEstablishmentDetailUseCase(query);
      },
      inject: [
        SuperAdminEstablishmentProviders.SUPER_ADMIN_ESTABLISHMENT_QUERY,
      ],
    },
    {
      provide: SuspendEstablishmentUseCase,
      useFactory: (
        uow: UnitOfWork,
        establishmentRepository: EstablishmentRepository,
        establishmentSuspensionRepository: EstablishmentSuspensionRepository,
        findEstablishmentAdminEmailService: FindEstablishmentAdminEmailService,
        cancelOrdersBySuspensionService: CancelOrdersBySuspensionService,
        mailService: MailService,
      ) => {
        return new SuspendEstablishmentUseCase(
          uow,
          establishmentRepository,
          establishmentSuspensionRepository,
          findEstablishmentAdminEmailService,
          cancelOrdersBySuspensionService,
          mailService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        EstablishmentProviders.ESTABLISHMENT_REPOSITORY,
        SuperAdminEstablishmentProviders.ESTABLISHMENT_SUSPENSION_REPOSITORY,
        SuperAdminEstablishmentProviders.FIND_ESTABLISHMENT_ADMIN_EMAIL_SERVICE,
        OrderProviders.CANCEL_ORDERS_BY_SUSPENSION_SERVICE,
        Providers.MAIL_SERVICE,
      ],
    },
    {
      provide: RemoveEstablishmentSuspensionUseCase,
      useFactory: (
        uow: UnitOfWork,
        establishmentRepository: EstablishmentRepository,
        establishmentSuspensionRepository: EstablishmentSuspensionRepository,
        findEstablishmentAdminEmailService: FindEstablishmentAdminEmailService,
        mailService: MailService,
      ) => {
        return new RemoveEstablishmentSuspensionUseCase(
          uow,
          establishmentRepository,
          establishmentSuspensionRepository,
          findEstablishmentAdminEmailService,
          mailService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        EstablishmentProviders.ESTABLISHMENT_REPOSITORY,
        SuperAdminEstablishmentProviders.ESTABLISHMENT_SUSPENSION_REPOSITORY,
        SuperAdminEstablishmentProviders.FIND_ESTABLISHMENT_ADMIN_EMAIL_SERVICE,
        Providers.MAIL_SERVICE,
      ],
    },
    {
      provide: AutoExpireEstablishmentSuspensionsUseCase,
      useFactory: (
        uow: UnitOfWork,
        establishmentRepository: EstablishmentRepository,
        establishmentSuspensionRepository: EstablishmentSuspensionRepository,
        findEstablishmentAdminEmailService: FindEstablishmentAdminEmailService,
        mailService: MailService,
      ) => {
        return new AutoExpireEstablishmentSuspensionsUseCase(
          uow,
          establishmentRepository,
          establishmentSuspensionRepository,
          findEstablishmentAdminEmailService,
          mailService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        EstablishmentProviders.ESTABLISHMENT_REPOSITORY,
        SuperAdminEstablishmentProviders.ESTABLISHMENT_SUSPENSION_REPOSITORY,
        SuperAdminEstablishmentProviders.FIND_ESTABLISHMENT_ADMIN_EMAIL_SERVICE,
        Providers.MAIL_SERVICE,
      ],
    },
    {
      provide: ExpireEstablishmentSuspensionsJob,
      useFactory: (moduleRef: ModuleRef) => {
        return new ExpireEstablishmentSuspensionsJob(moduleRef);
      },
      inject: [ModuleRef],
    },
  ],
})
export class SuperAdminEstablishmentModule {}
