import { AggregateRoot } from '@/shared/domain/entities/aggregate-root';
import { Audit, BaseProps } from '@/shared/domain/entities/entity';
import {
  CreateRepository,
  DeleteRepository,
  UpdateRepository,
} from '@/shared/domain/repositories/repository';
import { Id } from '@/shared/domain/vos/id.vo';

export interface EstablishmentScopedRepository<
  E extends AggregateRoot<BaseProps, Audit>,
>
  extends
    FindByIdEstablishmentScopedRepository<E>,
    CreateRepository<E>,
    UpdateRepository<E>,
    DeleteRepository<E> {}

export interface FindByIdEstablishmentScopedRepository<
  E extends AggregateRoot<BaseProps, Audit>,
> {
  findById(id: Id, establishmentId: Id): Promise<E | null>;
}

export interface FindByIdsEstablishmentScopedRepository<
  E extends AggregateRoot<BaseProps, Audit>,
> {
  findByIds(ids: Id[], establishmentId: Id): Promise<E[]>;
}
