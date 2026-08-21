import { FuncionalityProviders } from '@/core/establishment/functionality/application/constants/providers';
import { FunctionalityQuery } from '@/core/establishment/functionality/application/queries/functionality.query';
import { FindAllRolesFuncionalitiesUseCase } from '@/core/establishment/functionality/application/usecases/find-all-roles-funcionalities/find-all-roles-funcionalities.usecase';
import { FunctionalityTypeOrmQuery } from '@/core/establishment/functionality/infra/database/typeorm/queries/funcionality.query';
import { FunctionalitySchema } from '@/core/establishment/functionality/infra/database/typeorm/schemas/functionality.schema';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FunctionalityController } from './controllers/functionality.controller';

@Module({
  imports: [TypeOrmModule.forFeature([FunctionalitySchema])],
  controllers: [FunctionalityController],
  providers: [
    {
      provide: FuncionalityProviders.FUNCTIONALITY_QUERY,
      useClass: FunctionalityTypeOrmQuery,
    },
    {
      provide: FindAllRolesFuncionalitiesUseCase,
      useFactory: (functionalityQuery: FunctionalityQuery) => {
        return new FindAllRolesFuncionalitiesUseCase(functionalityQuery);
      },
      inject: [FuncionalityProviders.FUNCTIONALITY_QUERY],
    },
  ],
  exports: [FuncionalityProviders.FUNCTIONALITY_QUERY],
})
export class FunctionalityModule {}
