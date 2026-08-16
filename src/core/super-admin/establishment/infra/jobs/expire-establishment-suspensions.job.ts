import { AutoExpireEstablishmentSuspensionsUseCase } from '@/core/super-admin/establishment/application/usecases/auto-expire-establishment-suspensions/auto-expire-establishment-suspensions.usecase';
import { Logger } from '@nestjs/common';
import { ContextIdFactory, ModuleRef } from '@nestjs/core';
import { Cron, CronExpression } from '@nestjs/schedule';

// UnitOfWork is request-scoped, so AutoExpireEstablishmentSuspensionsUseCase
// (which depends on it) is transitively request-scoped too. @nestjs/schedule
// refuses to register @Cron() on a provider with a non-static dependency
// tree — it only warns and silently skips it, which is easy to miss. The
// fix is the pattern NestJS docs recommend for this exact situation:
// constructor-inject only the (static) ModuleRef, and resolve the
// request-scoped use case on demand inside the handler, under a manually
// created context.
export class ExpireEstablishmentSuspensionsJob {
  private readonly logger = new Logger(ExpireEstablishmentSuspensionsJob.name);

  constructor(private readonly moduleRef: ModuleRef) {}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async handle(): Promise<void> {
    try {
      const contextId = ContextIdFactory.create();
      const useCase = await this.moduleRef.resolve(
        AutoExpireEstablishmentSuspensionsUseCase,
        contextId,
        { strict: false },
      );
      await useCase.execute();
    } catch (error) {
      this.logger.error('Error expiring establishment suspensions', error);
    }
  }
}
