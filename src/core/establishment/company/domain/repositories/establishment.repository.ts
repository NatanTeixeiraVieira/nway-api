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
  /**
   * Atomically sets deactivatedAt only if the establishment is not already
   * deactivated. Returns false on conflict (already deactivated).
   */
  tryDeactivate(id: Id, deactivatedAt: Date): Promise<boolean>;
  /**
   * Atomically sets the reactivation-request fields (token, timestamps)
   * only if the establishment is currently deactivated. Re-callable while
   * already in reactivation_pending — regenerates the token, which is how a
   * super-admin restarts the process. Returns false if not deactivated.
   */
  tryStartReactivation(
    id: Id,
    token: string,
    tokenCreatedAt: Date,
    requestedAt: Date,
  ): Promise<boolean>;
  /**
   * Atomically consumes (nulls out) the reactivation token only if it
   * matches and hasn't expired. Covers single-use and expiry as a
   * concurrency-safe backstop on top of the aggregate-level check. Returns
   * false on mismatch/expiry/already-consumed.
   */
  tryConsumeReactivationToken(
    id: Id,
    token: string,
    cutoff: Date,
  ): Promise<boolean>;
  /**
   * Atomically clears deactivation fields and sets the new subscription
   * details, only if the establishment is currently deactivated.
   */
  tryCompleteReactivation(
    id: Id,
    subscriptionId: string,
    nextDueDate: Date,
  ): Promise<boolean>;
}
