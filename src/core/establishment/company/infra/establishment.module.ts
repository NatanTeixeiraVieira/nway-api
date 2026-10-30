import { EditLockProviders } from '@/core/establishment/edit-lock/application/constants/providers';
import { AssertEditLockService } from '@/core/establishment/edit-lock/application/services/assert-edit-lock.service';
import { EditLockModule } from '@/core/establishment/edit-lock/infra/edit-lock.module';
import { CollaboratorProviders } from '@/core/establishment/collaborator/application/constants/providers';
import { ActivateCollaboratorAdminService } from '@/core/establishment/collaborator/application/services/activate-collaborator.service';
import { RegisterCollaboratorService } from '@/core/establishment/collaborator/application/services/register-collaborator.service';
import { CollaboratorRepository } from '@/core/establishment/collaborator/domain/repositories/collaborator.repository';
import { CollaboratorModule } from '@/core/establishment/collaborator/infra/collaborator.module';
import { EstablishmentProviders } from '@/core/establishment/company/application/constants/providers';
import { PublishEstablishmentRegisteredInQueueHandler } from '@/core/establishment/company/application/handlers/publish-establishment-registered-in-queue.handler';
import { EstablishmentOutputMapper } from '@/core/establishment/company/application/outputs/establishment.output';
import { OpeningHourOutputMapper } from '@/core/establishment/company/application/outputs/opening-hour.output';
import { EstablishmentQuery } from '@/core/establishment/company/application/queries/establishment.query';
import { PendingOrdersQuery } from '@/core/establishment/company/application/queries/pending-orders.query';
import { ActivateEstablishmentService } from '@/core/establishment/company/application/services/activate-establishment.service';
import { CompleteEstablishmentReactivationService } from '@/core/establishment/company/application/services/complete-establishment-reactivation.service';
import { CongigurePersonalizationUseCase } from '@/core/establishment/company/application/usecases/configure-personalization/configure-personalization.usecase';
import { ConfirmEstablishmentReactivationUseCase } from '@/core/establishment/company/application/usecases/confirm-reactivation/confirm-establishment-reactivation.usecase';
import { CreateOpeningHourUseCase } from '@/core/establishment/company/application/usecases/create-opening-hour/create-opening-hour.usecase';
import { DeactivateAccountUseCase } from '@/core/establishment/company/application/usecases/deactivate-account/deactivate-account.usecase';
import { DeleteOpeningHourUseCase } from '@/core/establishment/company/application/usecases/delete-opening-hour/delete-opening-hour.usecase';
import { FindAllFontsUseCase } from '@/core/establishment/company/application/usecases/find-all-fonts/find-all-fonts.usecase';
import { FindEstablishmentBySlugUseCase } from '@/core/establishment/company/application/usecases/find-by-slug/find-establishment-by-slug.usecase';
import { FindOpeningHoursPaginatedUseCase } from '@/core/establishment/company/application/usecases/find-all-opening-hours/find-all-opening-hours.usecase';
import { FindWeekdaysPaginatedUseCase } from '@/core/establishment/company/application/usecases/find-all-weekdays/find-all-weekdays.usecase';
import { FindEstablishmentSettingsUseCase } from '@/core/establishment/company/application/usecases/find-establishment-settings/find-establishment-settings.usecase';
import { FindPersonalizationSettingsUseCase } from '@/core/establishment/company/application/usecases/find-personalization-settings/find-personalization-settings.usecase';
import { RegisterEstablishmentUseCase } from '@/core/establishment/company/application/usecases/register/register-establishment.usecase';
import { SearchEstablishmentsUseCase } from '@/core/establishment/company/application/usecases/search-establishments/search-establishments.usecase';
import { UpdateOpeningHourUseCase } from '@/core/establishment/company/application/usecases/update-opening-hour/update-opening-hour.usecase';
import { UpdateSettingsUseCase } from '@/core/establishment/company/application/usecases/update-settings/update-settings.usecase';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { EstablishmentController } from '@/core/establishment/company/infra/controllers/establishment.controller';
import { EstablishmentTypeOrmQuery } from '@/core/establishment/company/infra/database/typeorm/queries/establishment.query';
import { PendingOrdersTypeOrmQuery } from '@/core/establishment/company/infra/database/typeorm/queries/pending-orders.query';
import { EstablishmentTypeOrmRepository } from '@/core/establishment/company/infra/database/typeorm/repositories/establishment-typeorm.repository';
import { EstablishmentThemeSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment-theme.schema';
import { EstablishmentSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment.schema';
import { FontSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/font.schema';
import { OpeningHourSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/opening-hour.schema';
import { WeekdaySchema } from '@/core/establishment/company/infra/database/typeorm/schemas/weekday.schema';
import { StatusProviders } from '@/core/order/status/application/constants/providers';
import { StatusRepository } from '@/core/order/status/domain/repositories/status.repository';
import { StatusModule } from '@/core/order/status/infra/status.module';
import { RoleProviders } from '@/core/establishment/role/application/constants/providers';
import { RoleRepository } from '@/core/establishment/role/domain/repositories/role.repository';
import { RoleModule } from '@/core/establishment/role/infra/role.module';
import { FindEstablishmentAdminEmailService } from '@/core/super-admin/establishment/application/services/find-establishment-admin-email.service';
import { LoggedUserService } from '@/shared/application/auth/services/logged-user.service';
import { Providers } from '@/shared/application/constants/providers';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { CityQuery } from '@/shared/application/queries/city.query';
import { PlanQuery } from '@/shared/application/queries/plan.query';
import { CnpjService } from '@/shared/application/services/cnpj.service';
import { MailService } from '@/shared/application/services/mail.service';
import { PaymentService } from '@/shared/application/services/payment.service';
import { PostalCodeService } from '@/shared/application/services/postal-code.service';
import { StorageService } from '@/shared/application/services/storage.service';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { DatabaseModule } from '@/shared/infra/database/database.module';
import { EventsModule } from '@/shared/infra/events/events.module';
import { CnpjModule } from '@/shared/infra/services/cnpj/cnpj-service.module';
import { MailServiceModule } from '@/shared/infra/services/mail/mail.module';
import { PaymentModule } from '@/shared/infra/services/payment/payment.module';
import { PostalCodeModule } from '@/shared/infra/services/postal-code/postal-code.module';
import { StorageModule } from '@/shared/infra/services/storage/storage.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    EditLockModule,
    TypeOrmModule.forFeature([
      EstablishmentSchema,
      FontSchema,
      EstablishmentThemeSchema,
      WeekdaySchema,
      OpeningHourSchema,
    ]),
    PaymentModule,
    DatabaseModule,
    PostalCodeModule,
    StorageModule,
    CnpjModule,
    EventsModule,
    CollaboratorModule,
    StatusModule,
    RoleModule,
    MailServiceModule,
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
      provide: EstablishmentProviders.FIND_ESTABLISHMENT_ADMIN_EMAIL_SERVICE,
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
      provide:
        EstablishmentProviders.COMPLETE_ESTABLISHMENT_REACTIVATION_SERVICE,
      useFactory: (
        uow: UnitOfWork,
        establishmentRepository: EstablishmentRepository,
        findEstablishmentAdminEmailService: FindEstablishmentAdminEmailService,
        mailService: MailService,
      ) => {
        return new CompleteEstablishmentReactivationService(
          uow,
          establishmentRepository,
          findEstablishmentAdminEmailService,
          mailService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        EstablishmentProviders.ESTABLISHMENT_REPOSITORY,
        EstablishmentProviders.FIND_ESTABLISHMENT_ADMIN_EMAIL_SERVICE,
        Providers.MAIL_SERVICE,
      ],
    },
    {
      provide: ConfirmEstablishmentReactivationUseCase,
      useFactory: (
        uow: UnitOfWork,
        establishmentRepository: EstablishmentRepository,
        completeEstablishmentReactivationService: CompleteEstablishmentReactivationService,
        findEstablishmentAdminEmailService: FindEstablishmentAdminEmailService,
        paymentService: PaymentService,
        mailService: MailService,
        envConfigService: EnvConfigService,
      ) => {
        return new ConfirmEstablishmentReactivationUseCase(
          uow,
          establishmentRepository,
          completeEstablishmentReactivationService,
          findEstablishmentAdminEmailService,
          paymentService,
          mailService,
          envConfigService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        EstablishmentProviders.ESTABLISHMENT_REPOSITORY,
        EstablishmentProviders.COMPLETE_ESTABLISHMENT_REACTIVATION_SERVICE,
        EstablishmentProviders.FIND_ESTABLISHMENT_ADMIN_EMAIL_SERVICE,
        Providers.PAYMENT_SERVICE,
        Providers.MAIL_SERVICE,
        Providers.ENV_CONFIG_SERVICE,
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
        statusRepository: StatusRepository,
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
          statusRepository,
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
        StatusProviders.STATUS_REPOSITORY,
      ],
    },
    {
      provide: CongigurePersonalizationUseCase,
      useFactory: (
        uow: UnitOfWork,
        loggedUserService: LoggedUserService,
        storageService: StorageService,
        establishmentRepository: EstablishmentRepository,
        establishmentQuery: EstablishmentQuery,
        assertEditLockService: AssertEditLockService,
      ) => {
        return new CongigurePersonalizationUseCase(
          uow,
          loggedUserService,
          storageService,
          establishmentRepository,
          establishmentQuery,
          assertEditLockService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        Providers.LOGGED_USER_SERVICE,
        Providers.STORAGE_SERVICE,
        EstablishmentProviders.ESTABLISHMENT_REPOSITORY,
        EstablishmentProviders.ESTABLISHMENT_QUERY,
        EditLockProviders.ASSERT_EDIT_LOCK_SERVICE,
      ],
    },
    {
      provide: UpdateSettingsUseCase,
      useFactory: (
        uow: UnitOfWork,
        loggedUserService: LoggedUserService,
        establishmentRepository: EstablishmentRepository,
        assertEditLockService: AssertEditLockService,
      ) => {
        return new UpdateSettingsUseCase(
          uow,
          loggedUserService,
          establishmentRepository,
          assertEditLockService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        Providers.LOGGED_USER_SERVICE,
        EstablishmentProviders.ESTABLISHMENT_REPOSITORY,
        EditLockProviders.ASSERT_EDIT_LOCK_SERVICE,
      ],
    },
    {
      provide: FindPersonalizationSettingsUseCase,
      useFactory: (
        loggedUserService: LoggedUserService,
        establishmentQuery: EstablishmentQuery,
        storageService: StorageService,
      ) => {
        return new FindPersonalizationSettingsUseCase(
          loggedUserService,
          establishmentQuery,
          storageService,
        );
      },
      inject: [
        Providers.LOGGED_USER_SERVICE,
        EstablishmentProviders.ESTABLISHMENT_QUERY,
        Providers.STORAGE_SERVICE,
      ],
    },
    {
      provide: FindEstablishmentSettingsUseCase,
      useFactory: (
        loggedUserService: LoggedUserService,
        establishmentQuery: EstablishmentQuery,
      ) => {
        return new FindEstablishmentSettingsUseCase(
          loggedUserService,
          establishmentQuery,
        );
      },
      inject: [
        Providers.LOGGED_USER_SERVICE,
        EstablishmentProviders.ESTABLISHMENT_QUERY,
      ],
    },
    {
      provide: FindWeekdaysPaginatedUseCase,
      useFactory: (
        loggedUserService: LoggedUserService,
        establishmentQuery: EstablishmentQuery,
      ) => {
        return new FindWeekdaysPaginatedUseCase(
          loggedUserService,
          establishmentQuery,
        );
      },
      inject: [
        Providers.LOGGED_USER_SERVICE,
        EstablishmentProviders.ESTABLISHMENT_QUERY,
      ],
    },
    {
      provide: DeactivateAccountUseCase,
      useFactory: (
        uow: UnitOfWork,
        establishmentRepository: EstablishmentRepository,
        paymentService: PaymentService,
        loggedUserService: LoggedUserService,
        pendingOrdersQuery: PendingOrdersQuery,
      ) => {
        return new DeactivateAccountUseCase(
          uow,
          establishmentRepository,
          paymentService,
          loggedUserService,
          pendingOrdersQuery,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        EstablishmentProviders.ESTABLISHMENT_REPOSITORY,
        Providers.PAYMENT_SERVICE,
        Providers.LOGGED_USER_SERVICE,
        EstablishmentProviders.PENDING_ORDERS_QUERY,
      ],
    },
    {
      provide: EstablishmentProviders.PENDING_ORDERS_QUERY,
      useClass: PendingOrdersTypeOrmQuery,
    },
    {
      provide: FindOpeningHoursPaginatedUseCase,
      useFactory: (
        loggedUserService: LoggedUserService,
        establishmentQuery: EstablishmentQuery,
      ) => {
        return new FindOpeningHoursPaginatedUseCase(
          loggedUserService,
          establishmentQuery,
        );
      },
      inject: [
        Providers.LOGGED_USER_SERVICE,
        EstablishmentProviders.ESTABLISHMENT_QUERY,
      ],
    },
    OpeningHourOutputMapper,
    {
      provide: CreateOpeningHourUseCase,
      useFactory: (
        uow: UnitOfWork,
        establishmentRepository: EstablishmentRepository,
        establishmentQuery: EstablishmentQuery,
        loggedUserService: LoggedUserService,
        openingHourOutputMapper: OpeningHourOutputMapper,
      ) => {
        return new CreateOpeningHourUseCase(
          uow,
          establishmentRepository,
          establishmentQuery,
          loggedUserService,
          openingHourOutputMapper,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        EstablishmentProviders.ESTABLISHMENT_REPOSITORY,
        EstablishmentProviders.ESTABLISHMENT_QUERY,
        Providers.LOGGED_USER_SERVICE,
        OpeningHourOutputMapper,
      ],
    },
    {
      provide: UpdateOpeningHourUseCase,
      useFactory: (
        uow: UnitOfWork,
        establishmentRepository: EstablishmentRepository,
        establishmentQuery: EstablishmentQuery,
        loggedUserService: LoggedUserService,
      ) => {
        return new UpdateOpeningHourUseCase(
          uow,
          establishmentRepository,
          establishmentQuery,
          loggedUserService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        EstablishmentProviders.ESTABLISHMENT_REPOSITORY,
        EstablishmentProviders.ESTABLISHMENT_QUERY,
        Providers.LOGGED_USER_SERVICE,
      ],
    },
    {
      provide: DeleteOpeningHourUseCase,
      useFactory: (
        uow: UnitOfWork,
        establishmentRepository: EstablishmentRepository,
        loggedUserService: LoggedUserService,
      ) => {
        return new DeleteOpeningHourUseCase(
          uow,
          establishmentRepository,
          loggedUserService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        EstablishmentProviders.ESTABLISHMENT_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
      ],
    },
    {
      provide: FindAllFontsUseCase,
      useFactory: (establishmentQuery: EstablishmentQuery) => {
        return new FindAllFontsUseCase(establishmentQuery);
      },
      inject: [EstablishmentProviders.ESTABLISHMENT_QUERY],
    },
    {
      provide: SearchEstablishmentsUseCase,
      useFactory: (
        establishmentQuery: EstablishmentQuery,
        storageService: StorageService,
      ) => {
        return new SearchEstablishmentsUseCase(
          establishmentQuery,
          storageService,
        );
      },
      inject: [
        EstablishmentProviders.ESTABLISHMENT_QUERY,
        Providers.STORAGE_SERVICE,
      ],
    },
    {
      provide: FindEstablishmentBySlugUseCase,
      useFactory: (
        establishmentQuery: EstablishmentQuery,
        storageService: StorageService,
      ) => {
        return new FindEstablishmentBySlugUseCase(
          establishmentQuery,
          storageService,
        );
      },
      inject: [
        EstablishmentProviders.ESTABLISHMENT_QUERY,
        Providers.STORAGE_SERVICE,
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
    EstablishmentProviders.ESTABLISHMENT_QUERY,
    EstablishmentProviders.COMPLETE_ESTABLISHMENT_REACTIVATION_SERVICE,
  ],
})
export class EstablishmentModule {}
