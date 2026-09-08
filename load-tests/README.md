# Load & concurrency testing — nway-api

Academic project, local dev environment only. The goal here is **not**
absolute numbers (req/s, latency) — this machine has no infra equivalent to
production, so those are indicative only. What *is* environment-independent
and is the actual point of this suite, in priority order:

1. **Correctness under real concurrency** (`concurrency/`) — does firing N
   truly simultaneous requests at a handful of endpoints break an
   invariant? This is the important result. See each script's header
   comment for the specific risk it's checking.
2. **Relative comparison** between endpoints under the same load.
3. **Non-linear degradation** — latency that gets disproportionately worse
   as load increases, independent of absolute numbers.

## Tooling

**Artillery** (core, includes a built-in Socket.IO engine — no separate
package needed) for the throughput/ramp-up scenarios (`scenarios/`).
Chosen over k6 because k6 has no native Socket.IO support (only raw
WebSocket — Socket.IO runs its own framing on top, which k6 would need
custom, unmaintained tooling to speak), and Artillery's HTTP engine has a
built-in per-VU cookie jar, which this API's cookie-based auth needs.

The **concurrency/correctness scripts are plain Node/TS**, not Artillery —
a load-generation tool is built for statistical traffic over time
(arrival rates, ramps), not "fire N requests in the same tick and then
assert an invariant in Postgres." These use `Promise.all` for genuine
simultaneity and `pg` to check the DB directly afterward.

## One-time setup

```bash
pnpm containers:dev              # Postgres/Mongo/RabbitMQ/Keycloak (shared with dev/e2e)
cd load-tests && npm install && cd ..   # Artillery + concurrency-script deps (isolated from the main API's package.json)
```

`.env.loadtest` is a **dedicated environment** — its own Postgres schema
(`loadtest`, same `nway_db` database), its own port (`3335`), separate
from both `.env.development` (your regular dev data, never touched by any
of this) and `.env.test` (the Playwright e2e baseline). Keycloak/Mongo/
RabbitMQ containers are shared, since those aren't schema-isolated per
environment the way Postgres is.

### Postal-code stub server (required before any checkout flow)

`CartDeliveryQuoteService` calls a real external CEP API
(`cep.awesomeapi.com.br`) on every checkout to resolve the customer
address's coordinates — there is no offline/local path for this in the
codebase today. `.env.loadtest` points `POSTAL_CODE_API_BASE_URL` at a
local stub instead (`setup/postal-code-stub-server.ts`), so load runs
don't depend on, or hammer, a third-party service. **Start it before any
scenario or script that creates an order** (checkout, order-number
concurrency, cancel-order concurrency, WebSocket fan-out):

```bash
pnpm loadtest:postal-stub    # runs on :3336, leave it running in its own terminal
```

### Seed data

```bash
pnpm loadtest:prepare   # containers:dev + wait-for-postgres + reset (schema+Keycloak) + migrate + seed
```

This always starts from a clean `loadtest` schema — safe to re-run anytime.
`loadtest:reset-keycloak` runs as part of it because Keycloak users
persist independently of the Postgres schema reset (see that script's
docstring); without it, a second `loadtest:prepare` run would 409 on every
account it tries to recreate.

Volume is tunable via env vars (defaults shown) if you want a faster
smoke-test seed before committing to the full run:

```bash
LOAD_SEED_ESTABLISHMENTS=50 LOAD_SEED_PRODUCTS_PER_ESTABLISHMENT=24 \
LOAD_SEED_CUSTOMERS=200 LOAD_SEED_ADDRESSES_PER_CUSTOMER=3 \
LOAD_SEED_CATEGORIES_PER_ESTABLISHMENT=6 LOAD_SEED_PROMOTION_RATIO=0.1 \
LOAD_SEED_ORDER_CONCURRENCY_CUSTOMERS=10 \
pnpm loadtest:seed
```

Seeding writes:
- `seed/manifest.json` — IDs/emails for the **dedicated** concurrency
  fixtures (isolated from the bulk data so re-seeding never invalidates a
  concurrency script's state).
- `seed/establishments.csv`, `seed/customers.csv`, `seed/search-terms.csv`
  — payload data for the Artillery scenarios.

### Start the API against this environment

```bash
pnpm loadtest:start   # nest start on :3335, .env.loadtest — your regular `pnpm dev` on :3333 is unaffected
```

## Running the concurrency/correctness scripts

These are the most important results in this suite. Each prints a
PASS/FAIL line and writes evidence JSON to `results/`.

```bash
cd load-tests
npx ts-node concurrency/set-default-address.concurrency.ts   # the important one — see its header comment
npx ts-node concurrency/toggle-favorite.concurrency.ts
npx ts-node concurrency/order-number.concurrency.ts
npx ts-node concurrency/cancel-order.concurrency.ts          # needs the postal-code stub running
npx ts-node websocket/orders-fanout.ts                        # needs the postal-code stub running
```

(Or via Docker — see below. `API_BASE_URL`/`DB_HOST` default to
`localhost`/`.env.loadtest`'s values when run directly on the host.)

## Running the Artillery scenarios

**Rate limit ceiling (read this before running anything).** Every route
these scenarios hit inherits the app's global default throttle
(`ThrottlerModule.forRoot` in `app.module.ts`: 120 requests/60s per route
per IP, hardcoded, not env-configurable) — `/customer/login` and
`/collaborator/login` have their own tighter override (5/60s). Since the
load generator always originates from one IP, that's a hard ceiling of
~2 req/s per route, confirmed empirically while building this suite (a
few requests in a row from manual testing already triggered `429
ThrottlerException`). All six scenarios are calibrated to **1 req/s**,
safely under that ceiling — going higher just measures 429 rejections,
not the endpoint. This was a deliberate choice (confirmed with the user)
to respect the app's own rate limiting rather than modify application
source to raise it, so the "load" here is modest by design; the
correctness/relative-comparison/degradation goals (see top of this file)
still hold at this rate, just not raw throughput headroom beyond ~2 req/s.

The four write scenarios use **pre-authenticated sessions** instead of
logging in per iteration — an inline login-per-VU would immediately hit
the 5/60s login throttle at any sustained rate. These sessions are only
valid for ~10 minutes (Keycloak's own access-token lifespan for the
customer realm — confirmed by decoding a real token, not configurable via
`.env.loadtest`), so run this **immediately before** the write scenarios,
not once at the start of a session:

```bash
cd load-tests
npx ts-node setup/pre-authenticate.ts        # ~3.5min for 15 sessions (paced under the login throttle)
```

Then, right away:

```bash
npx artillery run scenarios/product-search.yml
npx artillery run scenarios/establishment-search.yml
npx artillery run scenarios/favorite-toggle.yml
npx artillery run scenarios/set-default-address.yml
npx artillery run scenarios/create-order.yml           # needs the postal-code stub running
npx artillery run scenarios/cancel-order.yml            # needs the postal-code stub running, run >=60s after create-order.yml (shared /customer/orders throttle bucket)
```

`scenarios/collaborator-socket-connect.yml` (WebSocket connection-volume,
not fan-out) needs a one-time cookie obtained outside Artillery — see that
file's header comment:

```bash
export LOAD_TEST_COLLABORATOR_COOKIE="$(npx ts-node setup/print-collaborator-cookie.ts)"
npx artillery run scenarios/collaborator-socket-connect.yml
```

Add `--output results/<name>.json` to any `artillery run` to keep the raw
report; `artillery report results/<name>.json` renders it as HTML.

## Running everything in an isolated Docker container

Isolates the load generator's own resource usage from the API process
(which runs on the host, not in a container — see below):

```bash
docker compose -f docker/docker-compose.load.yml run --rm load-generator artillery run scenarios/product-search.yml
docker compose -f docker/docker-compose.load.yml run --rm load-generator ts-node concurrency/set-default-address.concurrency.ts
```

The container reaches the host-run API and Postgres via
`host.docker.internal` (works natively on Docker Desktop; `extra_hosts` is
set for portability to a plain Docker Engine host too).

## Evaluating results

- **Concurrency scripts**: PASS/FAIL is printed directly and is the
  primary signal — read the `notes` field on any FAIL, it names the exact
  usecase file and line to look at.
- **Artillery scenarios**: `plugins.ensure` fails the process (non-zero
  exit) if the declared `http.response_time.p95`/`p99` thresholds are
  breached. Error-rate isn't gated automatically (Artillery's exact
  aggregate-error-rate metric name isn't documented clearly enough to
  trust blindly) — check the run summary's `http.codes` breakdown /
  `vusers.failed` against the target error rate (<1%) by hand.

## Known findings, verified by actually running these scripts

- **The app's own rate limiter, not the database, is the dominant
  bottleneck for every read/write scenario in this suite.** All target
  routes inherit a global 120 req/60s-per-IP default
  (`ThrottlerModule.forRoot`, `app.module.ts`, hardcoded); login routes
  are tighter still (5/60s, `@Throttle` on `/customer/login` and
  `/collaborator/login`). From a single-IP load generator this caps
  meaningful throughput at ~2 req/s per route — confirmed by triggering
  `429 ThrottlerException` with a handful of manual requests while
  building this suite. Testing beyond that ceiling would require either a
  distributed generator (multiple source IPs) or relaxing the throttle in
  application code, neither of which was done — see the scenarios'
  comments for how each was calibrated around this.
- **Login returns Keycloak's own access token verbatim, and Keycloak's
  configured lifespan for it is ~10 minutes** — not the 1-hour value
  `.env.loadtest`'s `CUSTOMER_ACCESS_TOKEN_EXPIRES_IN` suggests (that
  setting is never read on this path; confirmed by decoding a real
  token's `iat`/`exp`). Sessions expire faster than a first guess would
  assume — relevant to anyone building on top of this login flow, not
  just to this suite's own pre-authentication step (which is timed around
  it, see above).
- `PATCH /customer/addresses/:id/default`: the current-default read
  happens outside the transaction, unlocked — but **data integrity is
  protected**: `customer_addresses` has a partial unique index
  (`uq_customer_addresses__customer_id_is_default ON (customer_id) WHERE
  is_default = true AND deleted_at IS NULL`, present since the table's
  original migration), so Postgres itself refuses a second default row.
  What's real: concurrent requests **do** produce raw, unhandled 500s
  (`QueryFailedError` on the constraint violation propagating straight to
  the client) instead of a graceful conflict response — confirmed by
  running `set-default-address.concurrency.ts` against a live instance.
- `POST /customer/favorites/items/:id/toggle`: existence check happens
  outside the transaction; the DB unique constraint is the real guard.
  10 truly simultaneous toggles in a live run all returned 200 with no
  5xx and the invariant held (0 or 1 favorite row) — but the code path
  has no explicit handling for the unique-violation case a losing request
  could still hit under different timing, so this isn't a guarantee the
  way the order-number case below is.
- `PUT /customer/orders/:id/cancel`: reads on paper like the guard (read
  outside the transaction, no `WHERE canceled_at IS NULL` on the update)
  could let more than one concurrent request "win" and duplicate the
  `order.canceled` event. **Verified this is NOT what happens**: 8 truly
  simultaneous cancel requests for the same order consistently produced
  exactly one `204` and seven clean `409 Conflict` responses, with
  exactly one event observed — something downstream (likely row-level
  locking from the UPDATE inside the transaction) serializes these in
  practice.
- `POST /customer/orders`'s `order_number` generation (atomic
  `INSERT ... ON CONFLICT DO UPDATE ... RETURNING`, inside the
  transaction) is expected to hold up — its concurrency script exists to
  confirm this, not to hunt for a bug.
