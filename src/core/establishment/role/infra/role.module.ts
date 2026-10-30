import { EditLockQuery } from '@/core/establishment/edit-lock/application/queries/edit-lock.query';
import { EditLockProviders } from '@/core/establishment/edit-lock/application/constants/providers';
import { AssertEditLockService } from '@/core/establishment/edit-lock/application/services/assert-edit-lock.service';
import { EditLockModule } from '@/core/establishment/edit-lock/infra/edit-lock.module';
import { RoleProviders } from '@/core/establishment/role/application/constants/providers';
import { RoleOutputMapper } from '@/core/establishment/role/application/outputs/role.output';
import { RoleQuery } from '@/core/establishment/role/application/queries/role.query';
import { FindRoleService } from '@/core/establishment/role/application/services/find-role.service';
import { CreateRoleUseCase } from '@/core/establishment/role/application/usecases/create-role/create-role.usecase';
import { DeleteRoleUseCase } from '@/core/establishment/role/application/usecases/delete-role/delete-role.usecase';
import { FindRolesPaginatedUseCase } from '@/core/establishment/role/application/usecases/find-paginated/find-roles-paginated.usecase';
import { UpdateRoleUseCase } from '@/core/establishment/role/application/usecases/update-role/update-role.usecase';
import { RoleRepository } from '@/core/establishment/role/domain/repositories/role.repository';
import { RoleController } from '@/core/establishment/role/infra/controllers/role.controller';
import { RoleTypeOrmQuery } from '@/core/establishment/role/infra/database/typeorm/queries/role.query';
import { RoleTypeOrmRepository } from '@/core/establishment/role/infra/database/typeorm/repositories/role-typeorm.repository';
import { RoleSchema } from '@/core/establishment/role/infra/database/typeorm/schemas/role.schema';
import { RoleFunctionalitySchema } from '@/core/establishment/role/infra/database/typeorm/schemas/role_functionality.schema';
import { FuncionalityProviders } from '@/core/establishment/functionality/application/constants/providers';
import { FunctionalityQuery } from '@/core/establishment/functionality/application/queries/functionality.query';
import { FunctionalityModule } from '@/core/establishment/functionality/infra/functionality.module';
import { LoggedUserService } from '@/shared/application/auth/services/logged-user.service';
import { Providers } from '@/shared/application/constants/providers';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { DatabaseModule } from '@/shared/infra/database/database.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forFeature([RoleSchema, RoleFunctionalitySchema]),
    DatabaseModule,
    FunctionalityModule,
    EditLockModule,
  ],
  controllers: [RoleController],
  providers: [
    RoleOutputMapper,
    { provide: RoleProviders.ROLE_QUERY, useClass: RoleTypeOrmQuery },
    {
      provide: RoleProviders.FIND_ROLE_SERVICE,
      useFactory: (
        roleRepository: RoleRepository,
        loggedUserService: LoggedUserService,
        roleQuery: RoleQuery,
      ) => {
        return new FindRoleService(
          roleRepository,
          loggedUserService,
          roleQuery,
        );
      },
      inject: [
        RoleProviders.ROLE_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
        RoleProviders.ROLE_QUERY,
      ],
    },
    {
      provide: FindRolesPaginatedUseCase,
      useFactory: (
        roleQuery: RoleQuery,
        loggedUserService: LoggedUserService,
        editLockQuery: EditLockQuery,
      ) => {
        return new FindRolesPaginatedUseCase(
          roleQuery,
          loggedUserService,
          editLockQuery,
        );
      },
      inject: [
        RoleProviders.ROLE_QUERY,
        Providers.LOGGED_USER_SERVICE,
        EditLockProviders.EDIT_LOCK_QUERY,
      ],
    },
    {
      provide: CreateRoleUseCase,
      useFactory: (
        uow: UnitOfWork,
        roleRepository: RoleRepository,
        loggedUserService: LoggedUserService,
        roleOutputMapper: RoleOutputMapper,
        functionalityQuery: FunctionalityQuery,
      ) => {
        return new CreateRoleUseCase(
          uow,
          roleRepository,
          loggedUserService,
          roleOutputMapper,
          functionalityQuery,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        RoleProviders.ROLE_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
        RoleOutputMapper,
        FuncionalityProviders.FUNCTIONALITY_QUERY,
      ],
    },
    {
      provide: UpdateRoleUseCase,
      useFactory: (
        uow: UnitOfWork,
        roleRepository: RoleRepository,
        loggedUserService: LoggedUserService,
        functionalityQuery: FunctionalityQuery,
        assertEditLockService: AssertEditLockService,
      ) => {
        return new UpdateRoleUseCase(
          uow,
          roleRepository,
          loggedUserService,
          functionalityQuery,
          assertEditLockService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        RoleProviders.ROLE_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
        FuncionalityProviders.FUNCTIONALITY_QUERY,
        EditLockProviders.ASSERT_EDIT_LOCK_SERVICE,
      ],
    },
    {
      provide: DeleteRoleUseCase,
      useFactory: (
        uow: UnitOfWork,
        roleRepository: RoleRepository,
        loggedUserService: LoggedUserService,
        roleQuery: RoleQuery,
      ) => {
        return new DeleteRoleUseCase(
          uow,
          roleRepository,
          loggedUserService,
          roleQuery,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        RoleProviders.ROLE_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
        RoleProviders.ROLE_QUERY,
      ],
    },
    { provide: RoleProviders.ROLE_REPOSITORY, useClass: RoleTypeOrmRepository },
  ],
  exports: [
    RoleProviders.FIND_ROLE_SERVICE,
    RoleProviders.ROLE_REPOSITORY,
    RoleProviders.ROLE_QUERY,
  ],
})
export class RoleModule {}
