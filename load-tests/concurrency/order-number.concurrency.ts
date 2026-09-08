// Confirmatory test, not a bug hunt: order_number is generated via a
// single atomic `INSERT ... ON CONFLICT (establishment_id) DO UPDATE SET
// last_number = last_number + 1 RETURNING last_number` against
// establishment_order_sequences, inside the same transaction as the order
// insert (order-typeorm.repository.ts). That row-level lock should
// serialize concurrent checkouts for the same establishment and rule out
// duplicate/skipped order numbers by construction — this script exercises
// that under real concurrency and records the evidence.
//
// Each of N dedicated customers has their own cart pre-populated here, then
// all N checkouts for the SAME establishment fire in the same tick.
//
// Run: pnpm --dir load-tests concurrency:order-number

import { pool } from './shared/pg-client';
import { loginCustomer, apiRequest, Session } from './shared/http-client';
import { loadManifest } from './shared/manifest';
import { report } from './shared/report';

async function main() {
  const manifest = loadManifest();
  const { establishmentId, establishmentPaymentMethodId, productId, customerEmails } =
    manifest.concurrency.orderNumber;

  if (customerEmails.length < 2) {
    throw new Error(
      `[order-number] need at least 2 dedicated customers, manifest has ${customerEmails.length} — re-run "pnpm loadtest:seed"`,
    );
  }

  console.log(
    `[order-number] logging in ${customerEmails.length} dedicated customers and populating carts...`,
  );

  const sessions: Session[] = [];
  for (const email of customerEmails) {
    const session = await loginCustomer(email, manifest.password);
    const cartResponse = await apiRequest(session, 'POST', '/customer/cart/items', {
      productId,
      quantity: 1,
    });
    if (cartResponse.status >= 300) {
      throw new Error(
        `[order-number] failed to add cart item for "${email}": ${cartResponse.status} ${JSON.stringify(cartResponse.body)}`,
      );
    }
    sessions.push(session);
  }

  const before = await pool.query(
    `SELECT last_number FROM establishment_order_sequences WHERE establishment_id = $1`,
    [establishmentId],
  );
  const startingNumber: number = before.rows[0]?.last_number ?? 0;

  console.log(
    `[order-number] firing ${sessions.length} simultaneous checkouts against establishment ${establishmentId}`,
  );

  const responses = await Promise.all(
    sessions.map((session) =>
      apiRequest(session, 'POST', '/customer/orders', {
        establishmentPaymentMethodId,
      }),
    ),
  );

  const successCount = responses.filter((r) => r.status < 300).length;

  const duplicates = await pool.query(
    `SELECT order_number, count(*)::int AS count
     FROM orders
     WHERE establishment_id = $1 AND order_number > $2
     GROUP BY order_number
     HAVING count(*) > 1`,
    [establishmentId, startingNumber],
  );

  const after = await pool.query(
    `SELECT last_number FROM establishment_order_sequences WHERE establishment_id = $1`,
    [establishmentId],
  );
  const endingNumber: number = after.rows[0]?.last_number ?? 0;
  const sequenceDelta = endingNumber - startingNumber;

  const passed = duplicates.rows.length === 0 && sequenceDelta === successCount;

  report({
    name: 'order-number',
    passed,
    concurrency: sessions.length,
    invariant:
      'no duplicate order_number per establishment; sequence advances by exactly the number of successful checkouts',
    expected: { duplicates: 0, sequenceDelta: successCount },
    observed: { duplicates: duplicates.rows, sequenceDelta, successCount },
    httpStatuses: responses.map((r) => r.status),
    notes: passed
      ? 'order_number generation held up under concurrency, as expected from the ON CONFLICT DO UPDATE pattern.'
      : 'UNEXPECTED: duplicate order_number or sequence/success-count mismatch — investigate order-typeorm.repository.ts.',
  });

  await pool.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
