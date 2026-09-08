// Stand-in for the real https://cep.awesomeapi.com.br/json service that
// `PostalCodeAwesomeApiService` (src/shared/infra/services/postal-code/
// awesomeapi/postal-code-awesomeapi.service.ts) calls on the hot path of
// every checkout (`CartDeliveryQuoteService.quoteForAddress`). Load runs
// point `.env.loadtest`'s POSTAL_CODE_API_BASE_URL at this server instead
// of the real one, so order-creation load/concurrency tests don't depend
// on, or hammer, a third-party API. Response shape mirrors
// PostalCodeResponse exactly — only `cep`, `state`, `district`, `lat`,
// `address`, `lng`, `city` are actually read by the real service.
//
// Run standalone: `pnpm loadtest:postal-stub` (must be running before any
// checkout flow — seed, concurrency scripts, or Artillery order scenario).

import { createServer } from 'node:http';

const PORT = Number(process.env.POSTAL_CODE_STUB_PORT ?? 3336);

// Base coordinates roughly centered on São Paulo, offset deterministically
// per postal code so different seeded addresses land at different (but
// stable, re-derivable) distances from seeded establishments — same intent
// as e2e-seed.ts's "near" vs "far" real postal codes, without depending on
// real-world geocoding.
const BASE_LAT = -23.5505;
const BASE_LNG = -46.6333;

function hashToOffset(postalCode: string): number {
  let hash = 0;
  for (let i = 0; i < postalCode.length; i++) {
    hash = (hash * 31 + postalCode.charCodeAt(i)) % 100000;
  }
  // +/- ~0.5 degrees (~55km) — wide enough to land both inside and outside
  // typical delivery-price radius tiers (a few to a few dozen km).
  return (hash / 100000 - 0.5) * 1.0;
}

const server = createServer((req, res) => {
  const postalCode = (req.url ?? '').replace(/^\/+/, '').trim();

  if (!/^\d{8}$/.test(postalCode)) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ cep: null }));
    return;
  }

  const lat = BASE_LAT + hashToOffset(postalCode);
  const lng = BASE_LNG + hashToOffset(postalCode.split('').reverse().join(''));

  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(
    JSON.stringify({
      cep: postalCode,
      address_type: 'Rua',
      address_name: 'Load Test',
      address: 'Rua Load Test',
      state: 'SP',
      district: 'Centro',
      lat: lat.toFixed(6),
      lng: lng.toFixed(6),
      city: 'São Paulo',
      city_ibge: '3550308',
      ddd: '11',
    }),
  );
});

server.listen(PORT, () => {
  console.log(`[postal-code-stub] listening on http://localhost:${PORT}`);
});
