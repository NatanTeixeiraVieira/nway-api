import { StatusProviders } from '@/core/order/status/application/constants/providers';
import { StatusOutputMapper } from '@/core/order/status/application/outputs/status.output';
import { StatusQuery } from '@/core/order/status/application/queries/status.query';
import { CreateStatusUseCase } from '@/core/order/status/application/usecases/create-status/create-status.usecase';
import { DeleteStatusUseCase } from '@/core/order/status/application/usecases/delete-status/delete-status.usecase';
import { FindStatusesPaginatedUseCase } from '@/core/order/status/application/usecases/find-paginated/find-status-paginated.usecase';
import { UpdateStatusUseCase } from '@/core/order/status/application/usecases/update-status/update-status.usecase';
import { StatusRepository } from '@/core/order/status/domain/repositories/status.repository';
import { StatusTypeOrmQuery } from '@/core/order/status/infra/database/typeorm/queries/status.query';
import { StatusTypeOrmRepository } from '@/core/order/status/infra/database/typeorm/repositories/status-typeorm.repository';
import { StatusSchema } from '@/core/order/status/infra/database/typeorm/schemas/status.schema';
import { LoggedUserService } from '@/shared/application/auth/services/logged-user.service';
import { Providers } from '@/shared/application/constants/providers';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { DatabaseModule } from '@/shared/infra/database/database.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StatusController } from './controllers/status.controller';

@Module({
  imports: [TypeOrmModule.forFeature([StatusSchema]), DatabaseModule],
  controllers: [StatusController],
  providers: [
    StatusOutputMapper,
    {
      provide: StatusProviders.STATUS_REPOSITORY,
      useClass: StatusTypeOrmRepository,
    },
    {
      provide: StatusProviders.STATUS_QUERY,
      useClass: StatusTypeOrmQuery,
    },
    {
      provide: CreateStatusUseCase,
      useFactory: (
        uow: UnitOfWork,
        statusRepository: StatusRepository,
        loggedUserService: LoggedUserService,
        statusOutputMapper: StatusOutputMapper,
      ) => {
        return new CreateStatusUseCase(
          uow,
          statusRepository,
          loggedUserService,
          statusOutputMapper,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        StatusProviders.STATUS_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
        StatusOutputMapper,
      ],
    },
    {
      provide: UpdateStatusUseCase,
      useFactory: (
        uow: UnitOfWork,
        statusRepository: StatusRepository,
        loggedUserService: LoggedUserService,
        statusOutputMapper: StatusOutputMapper,
      ) => {
        return new UpdateStatusUseCase(
          uow,
          statusRepository,
          loggedUserService,
          statusOutputMapper,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        StatusProviders.STATUS_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
        StatusOutputMapper,
      ],
    },
    {
      provide: DeleteStatusUseCase,
      useFactory: (
        uow: UnitOfWork,
        statusRepository: StatusRepository,
        loggedUserService: LoggedUserService,
      ) => {
        return new DeleteStatusUseCase(
          uow,
          statusRepository,
          loggedUserService,
        );
      },
      inject: [
        Providers.UNIT_OF_WORK,
        StatusProviders.STATUS_REPOSITORY,
        Providers.LOGGED_USER_SERVICE,
      ],
    },
    {
      provide: FindStatusesPaginatedUseCase,
      useFactory: (
        statusQuery: StatusQuery,
        loggedUserService: LoggedUserService,
      ) => {
        return new FindStatusesPaginatedUseCase(statusQuery, loggedUserService);
      },
      inject: [StatusProviders.STATUS_QUERY, Providers.LOGGED_USER_SERVICE],
    },
  ],
  exports: [StatusProviders.STATUS_REPOSITORY],
})
export class StatusModule {}
