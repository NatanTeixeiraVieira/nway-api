import { AggregateRoot } from '@/shared/domain/entities/aggregate-root';
import { Audit, BaseProps } from '@/shared/domain/entities/entity';

export interface UnitOfWork {
  do<T>(workFn: (uow: UnitOfWork) => Promise<T>): Promise<T>;
  addAggregateRoot(aggregateRoot: AggregateRoot<BaseProps, Audit>): void;
  getAggregateRoots(): AggregateRoot<BaseProps, Audit>[];
}
