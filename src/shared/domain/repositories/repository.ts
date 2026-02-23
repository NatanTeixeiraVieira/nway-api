import { AggregateRoot } from '@/shared/domain/entities/aggregate-root';
import { Audit, BaseProps } from '@/shared/domain/entities/entity';
import { Id } from '@/shared/domain/vos/id.vo';

export interface Repository<E extends AggregateRoot<BaseProps, Audit>>
  extends
    FindByIdRepository<E>,
    CreateRepository<E>,
    UpdateRepository<E>,
    DeleteRepository<E> {}

export interface FindByIdRepository<E extends AggregateRoot<BaseProps, Audit>> {
  findById(id: Id): Promise<E | null>;
}

export interface CreateRepository<E extends AggregateRoot<BaseProps, Audit>> {
  create(aggregate: E): Promise<void>;
}

export interface UpdateRepository<E extends AggregateRoot<BaseProps, Audit>> {
  update(aggregate: E): Promise<void>;
}

export interface DeleteRepository<E extends AggregateRoot<BaseProps, Audit>> {
  delete(aggregate: E): Promise<void>;
}

export interface FindByIdsRepository<
  E extends AggregateRoot<BaseProps, Audit>,
> {
  findByIds(ids: Id[]): Promise<E[]>;
}

export interface BulkUpdateRepository<
  E extends AggregateRoot<BaseProps, Audit>,
> {
  bulkUpdate(aggregates: E[]): Promise<void>;
}
