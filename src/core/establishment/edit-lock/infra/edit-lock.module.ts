import { EditLockProviders } from '@/core/establishment/edit-lock/application/constants/providers';
import { AssertEditLockService } from '@/core/establishment/edit-lock/application/services/assert-edit-lock.service';
import { AcquireEditLockUseCase } from '@/core/establishment/edit-lock/application/usecases/acquire-edit-lock/acquire-edit-lock.usecase';
import { FindEditLockHolderUseCase } from '@/core/establishment/edit-lock/application/usecases/find-edit-lock-holder/find-edit-lock-holder.usecase';
import { RefreshEditLockUseCase } from '@/core/establishment/edit-lock/application/usecases/refresh-edit-lock/refresh-edit-lock.usecase';
import { ReleaseEditLockUseCase } from '@/core/establishment/edit-lock/application/usecases/release-edit-lock/release-edit-lock.usecase';
import { EditLockRepository } from '@/core/establishment/edit-lock/domain/repositories/edit-lock.repository';
import { EditLockController } from '@/core/establishment/edit-lock/infra/controllers/edit-lock.controller';
import { EditLockTypeOrmQuery } from '@/core/establishment/edit-lock/infra/database/typeorm/queries/edit-lock-typeorm.query';
import { EditLockTypeOrmRepository } from '@/core/establishment/edit-lock/infra/database/typeorm/repositories/edit-lock-typeorm.repository';
import { EditLockSchema } from '@/core/establishment/edit-lock/infra/database/typeorm/schemas/edit-lock.schema';
import { LoggedUserService } from '@/shared/application/auth/services/logged-user.service';
import { Providers } from '@/shared/application/constants/providers';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

const editLockDependencies = [
  EditLockProviders.EDIT_LOCK_REPOSITORY,
  Providers.LOGGED_USER_SERVICE,
];

@Module({
  imports: [TypeOrmModule.forFeature([EditLockSchema])],
  controllers: [EditLockController],
  providers: [
    {
      provide: EditLockProviders.EDIT_LOCK_REPOSITORY,
      useClass: EditLockTypeOrmRepository,
    },
    {
      provide: EditLockProviders.EDIT_LOCK_QUERY,
      useClass: EditLockTypeOrmQuery,
    },
    {
      provide: EditLockProviders.ASSERT_EDIT_LOCK_SERVICE,
      useFactory: (
        editLockRepository: EditLockRepository,
        loggedUserService: LoggedUserService,
      ) => new AssertEditLockService(editLockRepository, loggedUserService),
      inject: editLockDependencies,
    },
    {
      provide: AcquireEditLockUseCase,
      useFactory: (
        editLockRepository: EditLockRepository,
        loggedUserService: LoggedUserService,
      ) => new AcquireEditLockUseCase(editLockRepository, loggedUserService),
      inject: editLockDependencies,
    },
    {
      provide: RefreshEditLockUseCase,
      useFactory: (
        editLockRepository: EditLockRepository,
        loggedUserService: LoggedUserService,
      ) => new RefreshEditLockUseCase(editLockRepository, loggedUserService),
      inject: editLockDependencies,
    },
    {
      provide: ReleaseEditLockUseCase,
      useFactory: (
        editLockRepository: EditLockRepository,
        loggedUserService: LoggedUserService,
      ) => new ReleaseEditLockUseCase(editLockRepository, loggedUserService),
      inject: editLockDependencies,
    },
    {
      provide: FindEditLockHolderUseCase,
      useFactory: (
        editLockRepository: EditLockRepository,
        loggedUserService: LoggedUserService,
      ) => new FindEditLockHolderUseCase(editLockRepository, loggedUserService),
      inject: editLockDependencies,
    },
  ],
  exports: [
    EditLockProviders.ASSERT_EDIT_LOCK_SERVICE,
    EditLockProviders.EDIT_LOCK_QUERY,
  ],
})
export class EditLockModule {}
