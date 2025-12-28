import { AggregateRoot } from '@/shared/domain/entities/aggregate-root';
import { Audit, BaseProps } from '@/shared/domain/entities/entity';

export interface UnitOfWork {
  start(): Promise<void>;
  commit(): Promise<void>;
  rollback(): Promise<void>;
  getTransaction(): unknown;
  do<T>(workFn: (uow: UnitOfWork) => Promise<T>): Promise<T>;
  addAggregateRoot(aggregateRoot: AggregateRoot<BaseProps, Audit>): void;
  addRootEntities(): AggregateRoot<BaseProps, Audit>[];
}
