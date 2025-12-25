import { Audit, BaseProps } from '@/shared/domain/entities/entity';
import { RootEntity } from '@/shared/domain/entities/root-entity';

export interface Repository<E extends RootEntity<BaseProps, Audit>>
  extends
    FindByIdRepository<E>,
    CreateRepository<E>,
    UpdateRepository<E>,
    DeleteRepository<E> {}

export interface FindByIdRepository<E extends RootEntity<BaseProps, Audit>> {
  findById(id: string): Promise<E | null>;
}

export interface CreateRepository<E extends RootEntity<BaseProps, Audit>> {
  create(aggregate: E): Promise<void>;
}

export interface UpdateRepository<E extends RootEntity<BaseProps, Audit>> {
  update(aggregate: E): Promise<void>;
}

export interface DeleteRepository<E extends RootEntity<BaseProps, Audit>> {
  delete(aggregate: E): Promise<void>;
}
