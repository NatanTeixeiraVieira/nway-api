import { Providers } from '@/shared/application/constants/providers';
import { UnitOfWorkTypeOrm } from '@/shared/infra/database/typeorm/repositories/unit-of-work/unit-of-work-typeorm';
import { Global, Module } from '@nestjs/common';

@Global()
@Module({
  providers: [{ provide: Providers.UNIT_OF_WORK, useClass: UnitOfWorkTypeOrm }],
  exports: [Providers.UNIT_OF_WORK],
})
export class DatabaseModule {}
