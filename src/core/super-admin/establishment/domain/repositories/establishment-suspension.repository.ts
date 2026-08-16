import {
  EstablishmentSuspension,
  EstablishmentSuspensionEventType,
} from '@/core/super-admin/establishment/domain/entities/establishment-suspension.aggregate';
import {
  CreateRepository,
  UpdateRepository,
} from '@/shared/domain/repositories/repository';
import { Id } from '@/shared/domain/vos/id.vo';

export interface EstablishmentSuspensionRepository
  extends
    CreateRepository<EstablishmentSuspension>,
    UpdateRepository<EstablishmentSuspension> {
  /**
   * The currently open (reactivatedAt IS NULL) suspension or deactivation
   * history row for an establishment, if any. eventType is required since
   * both kinds of event share this table — omitting it would let a
   * deactivation row be picked up as an open suspension (or vice versa).
   */
  findOpenByEstablishmentId(
    establishmentId: Id,
    eventType: EstablishmentSuspensionEventType,
  ): Promise<EstablishmentSuspension | null>;
}
