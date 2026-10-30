import {
  EDIT_LOCK_HEARTBEAT_TIMEOUT_SECONDS,
  EDIT_LOCK_IDLE_TIMEOUT_MINUTES,
} from '@/core/establishment/edit-lock/domain/constants/edit-lock-limits';

/**
 * SQL predicate for "this edit_locks row is still valid". Shared with the
 * listing queries that show who's editing each item, so the badge and the
 * lock itself never disagree on when a lock has expired. Both limits are
 * compile-time constants, never user input.
 */
export const activeEditLockCondition = (alias: string) =>
  `${alias}.heartbeat_at >= now() - make_interval(secs => ${EDIT_LOCK_HEARTBEAT_TIMEOUT_SECONDS})` +
  ` AND ${alias}.last_activity_at >= now() - make_interval(mins => ${EDIT_LOCK_IDLE_TIMEOUT_MINUTES})`;
