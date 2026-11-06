import { CollaboratorProviders } from '@/core/establishment/collaborator/application/constants/providers';
import { CollaboratorOutputMapper } from '@/core/establishment/collaborator/application/outputs/collaborator.output';
import { CollaboratorQuery } from '@/core/establishment/collaborator/application/queries/collaborator.query';
import { ActivateCollaboratorAdminService } from '@/core/establishment/collaborator/application/services/activate-collaborator.service';
import { AuthTokenService } from '@/core/establishment/collaborator/application/services/auth-tokens.service';
import { FindCollaboratorUserByIdService } from '@/core/establishment/collaborator/application/services/find-collaborator.service';
import { RegisterCollaboratorService } from '@/core/establishment/collaborator/application/services/register-collaborator.service';
import { CheckEmailUseCase } from '@/core/establishment/collaborator/application/usecases/check-email/check-email.usecase';
import { CreateCollaboratorUseCase } from '@/core/establishment/collaborator/application/usecases/create/create-collaborator.usecase';
import { DeleteCollaboratorUseCase } from '@/core/establishment/collaborator/application/usecases/delete/delete-collaborator.usecase';
import { FindCollaboratorMeUseCase } from '@/core/establishment/collaborator/application/usecases/find-me/find-collaborator-me.usecase';
import { FindCollaboratorsPaginatedUseCase } from '@/core/establishment/collaborator/application/usecases/find-paginated/find-collaborators-paginated.usecase';
import { ForgotPasswordUseCase } from '@/core/establishment/collaborator/application/usecases/forgot-password/forgot-password.usecase';
import { CollaboratorLoginUseCase } from '@/core/establishment/collaborator/application/usecases/login/collaborator-login.usecase';
import { CollaboratorLogoutUseCase } from '@/core/establishment/collaborator/application/usecases/logout/collaborator-logout.usecase';
import { CollaboratorRefreshTokenUseCase } from '@/core/establishment/collaborator/application/usecases/refresh/collaborator-refresh-token.usecase';
import { ResendVerifyEmailCodeUseCase } from '@/core/establishment/collaborator/application/usecases/resend-verify-email-code/resend-verify-email-code.usecase';
import { ResetPasswordUseCase } from '@/core/establishment/collaborator/application/usecases/reset-password/reset-password.usecase';
import { UpdateCollaboratorUseCase } from '@/core/establishment/collaborator/application/usecases/update/update-collaborator.usecase';
import { CollaboratorRepository } from '@/core/establishment/collaborator/domain/repositories/collaborator.repository';
import { CollaboratorController } from '@/core/establishment/collaborator/infra/controllers/collaborator.controller';
import { CollaboratorTypeOrmQuery } from '@/core/establishment/collaborator/infra/database/typeorm/queries/collaborator.query';
import { CollaboratorTypeOrmRepository } from '@/core/establishment/collaborator/infra/database/typeorm/repositories/collaborator-typeorm.repository';
import { CollaboratorSchema } from '@/core/establishment/collaborator/infra/database/typeorm/schemas/collaborator.schema';
import { EstablishmentProviders } from '@/core/establishment/company/application/constants/providers';
import { EstablishmentQuery } from '@/core/establishment/company/application/queries/establishment.query';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { EstablishmentModule } from '@/core/establishment/company/infra/establishment.module';
import { RoleProviders } from '@/core/establishment/role/application/constants/providers';
import { FindRoleService } from '@/core/establishment/role/application/services/find-role.service';
import { RoleModule } from '@/core/establishment/role/infra/role.module';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { LoggedUserService } from '@/shared/application/auth/services/logged-user.service';
import { Providers } from '@/shared/application/constants/providers';
import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { CookiesService } from '@/shared/application/services/cookies.service';
import { MailService } from '@/shared/application/services/mail.service';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { DatabaseModule } from '@/shared/infra/database/database.module';
import { CookiesModule } from '@/shared/infra/services/cookies/cookies.module';
import { MailServiceModule } from '@/shared/infra/services/mail/mail.module';
import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    RoleModule,
    DatabaseModule,
    CookiesModule,
    forwardRef(() => EstablishmentModule),
    MailServiceModule,
    TypeOrmModule.forFeature([CollaboratorSchema]),
  ],
  controllers: [CollaboratorController],
  providers: [
    {
      provide: CollaboratorProviders.COLLABORATOR_QUERY,
      useClass: CollaboratorTypeOrmQuery,
    },
    {
      provide: CollaboratorProviders.ACTIVATE_COLLABORATOR_ADMIN_SERVICE,
      useFactory: (
        collaboratorRepository: CollaboratorRepository,
        findRoleService: FindRoleService,
        authService: AuthService,
      ) => {
        return new ActivateCollaboratorAdminService(
          collaboratorRepository,
          findRoleService,
          authService,
        );
      },
      inject: [
        CollaboratorProviders.COLLABORATOR_REPOSITORY,
        RoleProviders.FIND_ROLE_SERVICE,
        Providers.AUTH_SERVICE_ESTABLISHMENT,
      ],
    },
    {
      provide: CollaboratorProviders.FIND_COLLABORATOR_USER_BY_ID_SERVICE,
      useFactory: (
        collaboratorQuery: CollaboratorQuery,
        findRoleService: FindRoleService,
      ) => {
        return new FindCollaboratorUserByIdService(
          collaboratorQuery,
          findRoleService,
        );
      },
      inject: [
        CollaboratorProviders.COLLABORATOR_QUERY,
        RoleProviders.FIND_ROLE_SERVICE,
      ],
    },
    CollaboratorOutputMapper,
    {
      provide: CollaboratorProviders.REGISTER_COLLABORATOR_SERVICE,
      useFactory: (
        findRoleService: FindRoleService,
        authService: AuthService,
        mailService: MailService,
        collaboratorRepository: CollaboratorRepository,
      ) => {
        return new RegisterCollaboratorService(
          findRoleService,
          authService,
          mailService,
          collaboratorRepository,
        );
      },
      inject: [
        RoleProviders.FIND_ROLE_SERVICE,
        Providers.AUTH_SERVICE_ESTABLISHMENT,
        Providers.MAIL_SERVICE,
        CollaboratorProviders.COLLABORATOR_REPOSITORY,
      ],
    },
    {
      provide: CollaboratorProviders.AUTH_TOKEN_SERVICE,
      useFactory: (
        envConfigService: EnvConfigService,
        cookiesService: CookiesService,
      ) => {
        return new AuthTokenService(envConfigService, cookiesService);
      },
      inject: [Providers.ENV_CONFIG_SERVICE, Providers.COOKIES_SERVICE],
    },
    {
      provide: CollaboratorProviders.COLLABORATOR_REPOSITORY,
      useClass: CollaboratorTypeOrmRepository,
    },
    {
      provide: CheckEmailUseCase,
      useFactory: (
        uow: UnitOfWork,
        collaboratorRepository: CollaboratorRepository,
        collaboratorOutputMapper: CollaboratorOutputMapper,
        authService: AuthService,
      ) => {
        return new CheckEmailUseCase(
          uow,
          collaboratorRepository,
          collaboratorOutputMapper,
          authService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        CollaboratorProviders.COLLABORATOR_REPOSITORY,
        CollaboratorOutputMapper,
        Providers.AUTH_SERVICE_ESTABLISHMENT,
      ],
    },

    {
      provide: CreateCollaboratorUseCase,
      useFactory: (
        uow: UnitOfWork,
        collaboratorRepository: CollaboratorRepository,
        collaboratorOutputMapper: CollaboratorOutputMapper,
        findRoleService: FindRoleService,
        loggedUserService: LoggedUserService,
        authService: AuthService,
      ) => {
        return new CreateCollaboratorUseCase(
          uow,
          collaboratorRepository,
          collaboratorOutputMapper,
          findRoleService,
          loggedUserService,
          authService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        CollaboratorProviders.COLLABORATOR_REPOSITORY,
        CollaboratorOutputMapper,
        RoleProviders.FIND_ROLE_SERVICE,
        Providers.LOGGED_USER_SERVICE,
        Providers.AUTH_SERVICE_ESTABLISHMENT,
      ],
    },
    {
      provide: UpdateCollaboratorUseCase,
      useFactory: (
        uow: UnitOfWork,
        collaboratorRepository: CollaboratorRepository,
        loggedUserService: LoggedUserService,
        findRoleService: FindRoleService,
        authService: AuthService,
      ) => {
        return new UpdateCollaboratorUseCase(
          uow,
          collaboratorRepository,
          loggedUserService,
          findRoleService,
          authService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        CollaboratorProviders.COLLABORATOR_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
        RoleProviders.FIND_ROLE_SERVICE,
        Providers.AUTH_SERVICE_ESTABLISHMENT,
      ],
    },
    {
      provide: FindCollaboratorsPaginatedUseCase,
      useFactory: (
        collaboratorQuery: CollaboratorQuery,
        loggedUserService: LoggedUserService,
      ) => {
        return new FindCollaboratorsPaginatedUseCase(
          collaboratorQuery,
          loggedUserService,
        );
      },
      inject: [
        CollaboratorProviders.COLLABORATOR_QUERY,
        Providers.LOGGED_USER_SERVICE,
      ],
    },
    {
      provide: FindCollaboratorMeUseCase,
      useFactory: (
        collaboratorRepository: CollaboratorRepository,
        establishmentQuery: EstablishmentQuery,
        loggedUserService: LoggedUserService,
        collaboratorOutputMapper: CollaboratorOutputMapper,
      ) => {
        return new FindCollaboratorMeUseCase(
          collaboratorRepository,
          establishmentQuery,
          loggedUserService,
          collaboratorOutputMapper,
        );
      },
      inject: [
        CollaboratorProviders.COLLABORATOR_REPOSITORY,
        EstablishmentProviders.ESTABLISHMENT_QUERY,
        Providers.LOGGED_USER_SERVICE,
        CollaboratorOutputMapper,
      ],
    },
    {
      provide: CollaboratorLoginUseCase,
      useFactory: (
        authService: AuthService,
        collaboratorRepository: CollaboratorRepository,
        establishmentRepository: EstablishmentRepository,
        authTokenService: AuthTokenService,
      ) => {
        return new CollaboratorLoginUseCase(
          authService,
          collaboratorRepository,
          establishmentRepository,
          authTokenService,
        );
      },
      inject: [
        Providers.AUTH_SERVICE_ESTABLISHMENT,
        CollaboratorProviders.COLLABORATOR_REPOSITORY,
        EstablishmentProviders.ESTABLISHMENT_REPOSITORY,
        CollaboratorProviders.AUTH_TOKEN_SERVICE,
      ],
    },
    {
      provide: CollaboratorLogoutUseCase,
      useFactory: (
        authService: AuthService,
        authTokenService: AuthTokenService,
      ) => {
        return new CollaboratorLogoutUseCase(authService, authTokenService);
      },
      inject: [
        Providers.AUTH_SERVICE_ESTABLISHMENT,
        CollaboratorProviders.AUTH_TOKEN_SERVICE,
      ],
    },
    {
      provide: CollaboratorRefreshTokenUseCase,
      useFactory: (
        authService: AuthService,
        authTokenService: AuthTokenService,
      ) => {
        return new CollaboratorRefreshTokenUseCase(
          authService,
          authTokenService,
        );
      },
      inject: [
        Providers.AUTH_SERVICE_ESTABLISHMENT,
        CollaboratorProviders.AUTH_TOKEN_SERVICE,
      ],
    },
    {
      provide: DeleteCollaboratorUseCase,
      useFactory: (
        uow: UnitOfWork,
        collaboratorRepository: CollaboratorRepository,
        loggedUserService: LoggedUserService,
        authService: AuthService,
        findRoleService: FindRoleService,
      ) => {
        return new DeleteCollaboratorUseCase(
          uow,
          collaboratorRepository,
          loggedUserService,
          authService,
          findRoleService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        CollaboratorProviders.COLLABORATOR_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
        Providers.AUTH_SERVICE_ESTABLISHMENT,
        RoleProviders.FIND_ROLE_SERVICE,
      ],
    },
    {
      provide: ForgotPasswordUseCase,
      useFactory: (
        uow: UnitOfWork,
        collaboratorRepository: CollaboratorRepository,
        mailService: MailService,
        envConfigService: EnvConfigService,
      ) => {
        return new ForgotPasswordUseCase(
          uow,
          collaboratorRepository,
          mailService,
          envConfigService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        CollaboratorProviders.COLLABORATOR_REPOSITORY,
        Providers.MAIL_SERVICE,
        Providers.ENV_CONFIG_SERVICE,
      ],
    },
    {
      provide: ResetPasswordUseCase,
      useFactory: (
        uow: UnitOfWork,
        collaboratorRepository: CollaboratorRepository,
        authService: AuthService,
      ) => {
        return new ResetPasswordUseCase(
          uow,
          collaboratorRepository,
          authService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        CollaboratorProviders.COLLABORATOR_REPOSITORY,
        Providers.AUTH_SERVICE_ESTABLISHMENT,
      ],
    },
    {
      provide: ResendVerifyEmailCodeUseCase,
      useFactory: (
        uow: UnitOfWork,
        collaboratorRepository: CollaboratorRepository,
        authService: AuthService,
        mailService: MailService,
      ) => {
        return new ResendVerifyEmailCodeUseCase(
          uow,
          collaboratorRepository,
          authService,
          mailService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        CollaboratorProviders.COLLABORATOR_REPOSITORY,
        Providers.AUTH_SERVICE_ESTABLISHMENT,
        Providers.MAIL_SERVICE,
      ],
    },
  ],
  exports: [
    CollaboratorProviders.REGISTER_COLLABORATOR_SERVICE,
    CollaboratorProviders.ACTIVATE_COLLABORATOR_ADMIN_SERVICE,
    CollaboratorProviders.FIND_COLLABORATOR_USER_BY_ID_SERVICE,
    CollaboratorProviders.COLLABORATOR_REPOSITORY,
    CollaboratorProviders.COLLABORATOR_QUERY,
  ],
})
export class CollaboratorModule {}
