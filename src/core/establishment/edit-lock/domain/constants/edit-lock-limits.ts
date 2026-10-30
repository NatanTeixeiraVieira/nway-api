// The frontend sends a heartbeat every 30s; three missed beats (a closed tab,
// a lost connection) release the lock without anyone having to ask.
export const EDIT_LOCK_HEARTBEAT_TIMEOUT_SECONDS = 90;

// A tab left open with nobody using it must not hold the item forever.
export const EDIT_LOCK_IDLE_TIMEOUT_MINUTES = 15;
