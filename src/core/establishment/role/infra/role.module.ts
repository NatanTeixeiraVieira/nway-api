import { RoleProviders } from '@/core/establishment/role/application/constants/providers';
import { FindRoleService } from '@/core/establishment/role/application/services/find-role-by-id.service';
import { RoleRepository } from '@/core/establishment/role/domain/repositories/role.repository';
import { RoleTypeOrmRepository } from '@/core/establishment/role/infra/database/typeorm/repositories/role-typeorm.repository';
import { RoleSchema } from '@/core/establishment/role/infra/database/typeorm/schemas/role.schema';
import { DatabaseModule } from '@/shared/infra/database/database.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([RoleSchema]), DatabaseModule],
  providers: [
    {
      provide: RoleProviders.FIND_ROLE_SERVICE,
      useFactory: (roleRepository: RoleRepository) => {
        return new FindRoleService(roleRepository);
      },
      inject: [RoleProviders.ROLE_REPOSITORY],
    },
    { provide: RoleProviders.ROLE_REPOSITORY, useClass: RoleTypeOrmRepository },
  ],
  exports: [RoleProviders.FIND_ROLE_SERVICE],
})
export class RoleModule {}
