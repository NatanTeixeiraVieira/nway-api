import { EstablishmentSuspension } from '@/core/super-admin/establishment/domain/entities/establishment-suspension.aggregate';
import {
  CreateRepository,
  UpdateRepository,
} from '@/shared/domain/repositories/repository';
import { Id } from '@/shared/domain/vos/id.vo';

export interface EstablishmentSuspensionRepository
  extends
    CreateRepository<EstablishmentSuspension>,
    UpdateRepository<EstablishmentSuspension> {
  /** The currently open suspension for an establishment (reactivatedAt IS NULL), if any. */
  findOpenByEstablishmentId(
    establishmentId: Id,
  ): Promise<EstablishmentSuspension | null>;
}
