import { Id } from '@/shared/domain/vos/id.vo';

export const EditLockResourceTypes = {
  PRODUCT: 'product',
  PAGE: 'page',
  ESTABLISHMENT: 'establishment',
  ROLE: 'role',
} as const;

export type EditLockResourceType =
  (typeof EditLockResourceTypes)[keyof typeof EditLockResourceTypes];

export type EditLockKey = {
  establishmentId: Id;
  resourceType: EditLockResourceType;
  resourceId: Id;
};

export type EditLockHolder = {
  collaboratorId: Id;
  collaboratorName: string;
  sessionId: string;
};

export type EditLockLease = {
  // Kept when the same session re-acquires, so the client can tell that
  // nobody else held (and therefore saved) the item in between.
  acquiredAt: Date;
  lastActivityAt: Date;
};

/**
 * Every method is a single conditional statement, so two tabs racing for the
 * same item can never both believe they hold it. A lock only counts while
 * its heartbeat is fresh and its holder has been active recently (see
 * edit-lock-limits.ts); an expired row is treated as free.
 */
export interface EditLockRepository {
  /**
   * Takes the lock if it's free, expired, or already held by this same
   * session. Returns null when another session holds a valid lock.
   */
  tryAcquire(
    key: EditLockKey,
    collaboratorId: Id,
    sessionId: string,
  ): Promise<EditLockLease | null>;
  /**
   * Renews the lock only while this session still holds it. Returns null
   * once it was lost (expired, or taken over after expiring).
   */
  tryHeartbeat(
    key: EditLockKey,
    sessionId: string,
    active: boolean,
  ): Promise<EditLockLease | null>;
  release(key: EditLockKey, sessionId: string): Promise<void>;
  findActiveHolder(key: EditLockKey): Promise<EditLockHolder | null>;
}
