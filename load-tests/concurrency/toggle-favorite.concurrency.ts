// ToggleFavoriteUseCase (nway-api/src/core/customer/favorite/application/
// usecases/toggle/toggle-favorite.usecase.ts) reads whether the favorite
// already exists OUTSIDE the transaction, before deciding to insert or
// delete. The actual integrity guard is a DB-level unique constraint
// (@Unique(customerId, productId) on CustomerFavoriteItemSchema) — this
// script checks (a) the DB invariant never breaks (count stays 0 or 1,
// never more) and (b) whether a losing concurrent request surfaces as a
// clean error or an unhandled 500 (the use case has no explicit handling
// for the unique-violation case).
//
// Run: pnpm --dir load-tests concurrency:favorite

import { pool } from './shared/pg-client';
import { loginCustomer, apiRequest } from './shared/http-client';
import { loadManifest } from './shared/manifest';
import { report } from './shared/report';

const CONCURRENCY = 10;

async function main() {
  const manifest = loadManifest();
  const { customerEmail, productId } = manifest.concurrency.favoriteToggle;

  const session = await loginCustomer(customerEmail, manifest.password);

  console.log(
    `[toggle-favorite] firing ${CONCURRENCY} simultaneous toggle requests for customer "${customerEmail}" / product ${productId}`,
  );

  const responses = await Promise.all(
    Array.from({ length: CONCURRENCY }, () =>
      apiRequest(session, 'POST', `/customer/favorites/items/${productId}/toggle`),
    ),
  );

  const after = await pool.query(
    `SELECT count(*)::int AS count FROM customer_favorite_items WHERE customer_id = (SELECT id FROM customers WHERE email = $1) AND product_id = $2`,
    [customerEmail, productId],
  );

  const favoriteCount = after.rows[0].count;
  const serverErrors = responses.filter((r) => r.status >= 500);

  report({
    name: 'toggle-favorite',
    passed: favoriteCount === 0 || favoriteCount === 1,
    concurrency: CONCURRENCY,
    invariant: 'customer_favorite_items has at most one row per (customer, product)',
    expected: '0 or 1',
    observed: favoriteCount,
    httpStatuses: responses.map((r) => r.status),
    notes:
      serverErrors.length > 0
        ? `${serverErrors.length}/${CONCURRENCY} requests returned 5xx — losing requests likely hit the unique-constraint violation ungracefully (see toggle-favorite.usecase.ts's pre-transaction existence check).`
        : 'no 5xx responses observed',
  });

  await pool.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
