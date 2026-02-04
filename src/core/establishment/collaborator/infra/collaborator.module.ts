import { CollaboratorProviders } from '@/core/establishment/collaborator/application/constants/providers';
import { CollaboratorOutputMapper } from '@/core/establishment/collaborator/application/outputs/collaborator.output';
import { RegisterCollaboratorService } from '@/core/establishment/collaborator/application/services/register-collaborator.service';
import { CheckEmailUseCase } from '@/core/establishment/collaborator/application/usecases/check-email/check-email.usecase';
import { CollaboratorRepository } from '@/core/establishment/collaborator/domain/repositories/collaborator.repository';
import { CollaboratorController } from '@/core/establishment/collaborator/infra/controllers/collaborator.controller';
import { CollaboratorTypeOrmRepository } from '@/core/establishment/collaborator/infra/database/typeorm/repositories/collaborator-typeorm.repository';
import { CollaboratorSchema } from '@/core/establishment/collaborator/infra/database/typeorm/schemas/collaborator.schema';
import { RoleProviders } from '@/core/establishment/role/application/constants/providers';
import { FindRoleService } from '@/core/establishment/role/application/services/find-role-by-id.service';
import { RoleModule } from '@/core/establishment/role/infra/role.module';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { Providers } from '@/shared/application/constants/providers';
import { MailService } from '@/shared/application/services/mail.service';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { AuthModule } from '@/shared/infra/auth/auth.module';
import { DatabaseModule } from '@/shared/infra/database/database.module';
import { MailServiceModule } from '@/shared/infra/services/mail/mail.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    RoleModule,
    DatabaseModule,
    AuthModule,
    MailServiceModule,
    TypeOrmModule.forFeature([CollaboratorSchema]),
  ],
  controllers: [CollaboratorController],
  providers: [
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
        Providers.AUTH_SERVICE,
        Providers.MAIL_SERVICE,
        CollaboratorProviders.COLLABORATOR_REPOSITORY,
      ],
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
        Providers.AUTH_SERVICE,
      ],
    },
  ],
  exports: [CollaboratorProviders.REGISTER_COLLABORATOR_SERVICE],
})
export class CollaboratorModule {}
