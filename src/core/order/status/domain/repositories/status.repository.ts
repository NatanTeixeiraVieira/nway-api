import { Status } from '@/core/order/status/domain/entities/status.aggregate';
import { EstablishmentScopedRepository } from '@/shared/domain/repositories/establishment-scoped.repository';
import { Id } from '@/shared/domain/vos/id.vo';

export interface StatusRepository extends EstablishmentScopedRepository<Status> {
  existsByNameAndEstablishmentId(
    name: string,
    establishmentId: Id,
    excludeCategoryId?: Id,
  ): Promise<boolean>;

  findSystemStatusByEstablishmentId(
    establishmentId: Id,
  ): Promise<Status | null>;

  findFinalStatusByEstablishmentId(establishmentId: Id): Promise<Status | null>;
}
