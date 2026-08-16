import { Establishment } from '@/core/establishment/company/domain/entities/establishment.aggregate';
import { Id } from '@/shared/domain/vos/id.vo';
import {
  CreateRepository,
  FindByIdRepository,
  UpdateRepository,
} from '@/shared/domain/repositories/repository';

export type ExpiredSuspension = {
  establishmentId: Id;
};

export interface EstablishmentRepository
  extends
    FindByIdRepository<Establishment>,
    CreateRepository<Establishment>,
    UpdateRepository<Establishment> {
  /**
   * Atomically sets the suspension fields only if the establishment is not
   * already suspended. Returns false (no rows affected) when a concurrent
   * request already suspended it first — the caller should treat that as a
   * conflict rather than retry, since the aggregate-level rule already
   * validated "not already suspended" against a (possibly stale) read.
   */
  trySuspend(id: Id, suspendedAt: Date, expiresAt: Date): Promise<boolean>;
  /**
   * Mirrors trySuspend for the removal path: only clears the suspension
   * fields if one is currently set.
   */
  tryRemoveSuspension(id: Id): Promise<boolean>;
  /**
   * Atomically clears suspension fields for every establishment whose
   * suspension has passed its expiresAt, in a single conditional UPDATE.
   * Safe to call concurrently (from overlapping cron runs, or racing a
   * manual removal) — each establishment can only be claimed once.
   */
  tryExpireDueSuspensions(): Promise<ExpiredSuspension[]>;
}
