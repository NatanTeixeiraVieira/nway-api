import { Audit, BaseProps } from '@/shared/domain/entities/entity';
import { RootEntity } from '@/shared/domain/entities/root-entity';

export interface UnitOfWork {
  start(): Promise<void>;
  commit(): Promise<void>;
  rollback(): Promise<void>;
  getTransaction(): unknown;
  do<T>(workFn: (uow: UnitOfWork) => Promise<T>): Promise<T>;
  addRootEntity(rootEntity: RootEntity<BaseProps, Audit>): void;
  addRootEntities(): RootEntity<BaseProps, Audit>[];
}
