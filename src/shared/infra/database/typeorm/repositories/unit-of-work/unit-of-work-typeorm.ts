import { AggregateRoot } from '@/shared/domain/entities/aggregate-root';
import { Audit, BaseProps } from '@/shared/domain/entities/entity';
import { EventDispatcher } from '@/shared/domain/events/event-dispatcher';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Injectable, Scope } from '@nestjs/common';
import { Transactional } from 'typeorm-transactional';

type AggregateRoots = AggregateRoot<BaseProps, Audit>;

@Injectable({ scope: Scope.REQUEST })
export class UnitOfWorkTypeOrm implements UnitOfWork {
  private readonly aggregateRoots: Set<AggregateRoots> =
    new Set<AggregateRoots>();
  private depth = 0;

  constructor(private readonly eventDispatcher: EventDispatcher) {}

  @Transactional()
  async do<T>(workFn: (uow: UnitOfWork) => Promise<T>): Promise<T> {
    try {
      this.depth++;

      const result = await workFn(this);

      if (this.depth === 1) {
        await this.finish();
      }

      return result;
    } catch (error) {
      if (this.depth === 1) {
        this.aggregateRoots.clear();
      }
      throw error;
    } finally {
      this.depth--;
    }
  }

  addAggregateRoot(aggregateRoot: AggregateRoot<BaseProps, Audit>): void {
    this.aggregateRoots.add(aggregateRoot);
  }

  getAggregateRoots(): AggregateRoot<BaseProps, Audit>[] {
    return Array.from(this.aggregateRoots);
  }

  private async finish(): Promise<void> {
    const aggregateRoots = [...this.getAggregateRoots()];

    for (const aggregateRoot of aggregateRoots) {
      await this.eventDispatcher.publish(aggregateRoot);
    }

    this.aggregateRoots.clear();
  }
}
