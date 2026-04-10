import { RoleProviders } from '@/core/establishment/role/application/constants/providers';
import { RoleOutputMapper } from '@/core/establishment/role/application/outputs/role.output';
import { FindRoleService } from '@/core/establishment/role/application/services/find-role-by-id.service';
import { CreateRoleUseCase } from '@/core/establishment/role/application/usecases/create-role/create-role.usecase';
import { DeleteRoleUseCase } from '@/core/establishment/role/application/usecases/delete-role/delete-category.usecase';
import { UpdateRoleUseCase } from '@/core/establishment/role/application/usecases/update-role/update-role.usecase';
import { RoleRepository } from '@/core/establishment/role/domain/repositories/role.repository';
import { RoleTypeOrmRepository } from '@/core/establishment/role/infra/database/typeorm/repositories/role-typeorm.repository';
import { RoleSchema } from '@/core/establishment/role/infra/database/typeorm/schemas/role.schema';
import { LoggedUserService } from '@/shared/application/auth/services/logged-user.service';
import { Providers } from '@/shared/application/constants/providers';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { DatabaseModule } from '@/shared/infra/database/database.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([RoleSchema]), DatabaseModule],
  providers: [
    RoleOutputMapper,
    {
      provide: RoleProviders.FIND_ROLE_SERVICE,
      useFactory: (roleRepository: RoleRepository) => {
        return new FindRoleService(roleRepository);
      },
      inject: [RoleProviders.ROLE_REPOSITORY],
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
  exports: [RoleProviders.FIND_ROLE_SERVICE],
})
export class RoleModule {}
