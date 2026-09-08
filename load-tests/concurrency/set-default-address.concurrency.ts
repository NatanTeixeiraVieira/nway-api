// Most important script in this suite — see ../../README.md.
//
// SetDefaultCustomerAddressUseCase (nway-api/src/core/customer/
// customer-addresses/application/usecases/set-default/
// set-default-customer-address.usecase.ts) reads the customer's current
// default address OUTSIDE the transaction, with no row lock
// (`findDefaultByCustomerId` is a plain `findOne`). Data integrity itself
// IS protected: `customer_addresses` has a partial unique index —
// `uq_customer_addresses__customer_id_is_default ON (customer_id) WHERE
// is_default = true AND deleted_at IS NULL` (present since the table's
// original migration) — so Postgres itself refuses a second row from ever
// being marked default concurrently. What's NOT protected is the request
// path: the use case has no try/catch around this specific constraint
// violation, so a losing concurrent request surfaces as a raw, unhandled
// `QueryFailedError` → 500, instead of a clean 4xx. This script checks
// both: the DB invariant (expected to hold, thanks to the index) and
// whether any request 500'd (expected NOT to, but currently does).
//
// Run: pnpm --dir load-tests concurrency:address
// (or via Docker: see ../docker/docker-compose.load.yml)

import { pool } from './shared/pg-client';
import { loginCustomer, apiRequest } from './shared/http-client';
import { loadManifest } from './shared/manifest';
import { report } from './shared/report';

async function main() {
  const manifest = loadManifest();
  const { customerEmail, addressIds } = manifest.concurrency.addressRace;

  if (addressIds.length < 2) {
    throw new Error(
      `[address-race] need at least 2 addresses, manifest has ${addressIds.length} — re-run "pnpm loadtest:seed"`,
    );
  }

  const session = await loginCustomer(customerEmail, manifest.password);

  const before = await pool.query(
    `SELECT count(*)::int AS count FROM customer_addresses WHERE customer_id = (SELECT customer_id FROM customer_addresses WHERE id = $1) AND is_default = true`,
    [addressIds[0]],
  );

  console.log(
    `[address-race] firing ${addressIds.length} simultaneous PATCH .../default requests for customer "${customerEmail}"`,
  );

  const responses = await Promise.all(
    addressIds.map((id) =>
      apiRequest(session, 'PATCH', `/customer/addresses/${id}/default`),
    ),
  );

  const after = await pool.query(
    `SELECT count(*)::int AS count FROM customer_addresses WHERE customer_id = (SELECT customer_id FROM customer_addresses WHERE id = $1) AND is_default = true`,
    [addressIds[0]],
  );

  const defaultCount = after.rows[0].count;
  const serverErrors = responses.filter((r) => r.status >= 500);

  report({
    name: 'set-default-address',
    passed: defaultCount === 1,
    concurrency: addressIds.length,
    invariant: 'exactly one customer_addresses row has is_default = true per customer',
    expected: 1,
    observed: defaultCount,
    httpStatuses: responses.map((r) => r.status),
    notes:
      defaultCount > 1
        ? 'DATA INTEGRITY BROKEN: more than one address ended up marked as default despite the partial unique index — investigate immediately, this should be impossible.'
        : serverErrors.length > 0
          ? `Data integrity holds (thanks to uq_customer_addresses__customer_id_is_default, not to application-level locking), but ${serverErrors.length}/${addressIds.length} concurrent requests returned 5xx (unhandled QueryFailedError on the constraint violation) instead of a graceful conflict response. before this run: ${before.rows[0].count} default address(es).`
          : `before this run: ${before.rows[0].count} default address(es)`,
  });

  await pool.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
