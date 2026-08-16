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
      ) => {
        return new FindRolesPaginatedUseCase(roleQuery, loggedUserService);
      },
      inject: [RoleProviders.ROLE_QUERY, Providers.LOGGED_USER_SERVICE],
    },
    {
      provide: CreateRoleUseCase,
      useFactory: (
        uow: UnitOfWork,
        roleRepository: RoleRepository,
        loggedUserService: LoggedUserService,
        roleOutputMapper: RoleOutputMapper,
      ) => {
        return new CreateRoleUseCase(
          uow,
          roleRepository,
          loggedUserService,
          roleOutputMapper,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        RoleProviders.ROLE_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
        RoleOutputMapper,
      ],
    },
    {
      provide: UpdateRoleUseCase,
      useFactory: (
        uow: UnitOfWork,
        roleRepository: RoleRepository,
        loggedUserService: LoggedUserService,
      ) => {
        return new UpdateRoleUseCase(uow, roleRepository, loggedUserService);
      },
      inject: [
        Providers.UNIT_OF_WORK,
        RoleProviders.ROLE_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
      ],
    },
    {
      provide: DeleteRoleUseCase,
      useFactory: (
        uow: UnitOfWork,
        roleRepository: RoleRepository,
        loggedUserService: LoggedUserService,
      ) => {
        return new DeleteRoleUseCase(uow, roleRepository, loggedUserService);
      },
      inject: [
        Providers.UNIT_OF_WORK,
        RoleProviders.ROLE_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
      ],
    },
    { provide: RoleProviders.ROLE_REPOSITORY, useClass: RoleTypeOrmRepository },
  ],
  exports: [RoleProviders.FIND_ROLE_SERVICE, RoleProviders.ROLE_REPOSITORY],
})
export class RoleModule {}
