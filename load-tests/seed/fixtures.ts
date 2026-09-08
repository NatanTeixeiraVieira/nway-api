// Pure, side-effect-free fixture generation shared between load-seed.ts
// (creates the data) and reset-keycloak-loadtest.ts (must delete the exact
// same set of Keycloak users the seed created, independently of whatever
// currently exists in Postgres — see that script's docstring for why this
// can't just be "whatever's in the DB right now").

export const LOAD_SEED_PASSWORD = process.env.LOAD_SEED_PASSWORD ?? 'LoadTest123!';

export const SeedConfig = {
  establishments: Number(process.env.LOAD_SEED_ESTABLISHMENTS ?? 50),
  productsPerEstablishment: Number(
    process.env.LOAD_SEED_PRODUCTS_PER_ESTABLISHMENT ?? 24,
  ),
  categoriesPerEstablishment: Number(
    process.env.LOAD_SEED_CATEGORIES_PER_ESTABLISHMENT ?? 6,
  ),
  customers: Number(process.env.LOAD_SEED_CUSTOMERS ?? 200),
  addressesPerCustomer: Number(process.env.LOAD_SEED_ADDRESSES_PER_CUSTOMER ?? 3),
  promotionRatio: Number(process.env.LOAD_SEED_PROMOTION_RATIO ?? 0.1),
  orderConcurrencyCustomers: Number(
    process.env.LOAD_SEED_ORDER_CONCURRENCY_CUSTOMERS ?? 10,
  ),
};

// Same check-digit algorithm as validateCnpj (src/shared/domain/validators/
// class-validator-fields.ts) — copied from scripts/e2e-seed.ts rather than
// imported, since that module runs its own seeding as a side effect of
// being imported (see its own docstring).
export function buildValidCnpj(base12: string): string {
  const weightsFirst = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const weightsSecond = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

  const calc = (digits: string, weights: number[]) => {
    const sum = digits
      .split('')
      .reduce((acc, digit, i) => acc + Number(digit) * weights[i], 0);
    const remainder = sum % 11;
    return remainder < 2 ? 0 : 11 - remainder;
  };

  const firstDigit = calc(base12, weightsFirst);
  const withFirst = base12 + firstDigit;
  const secondDigit = calc(withFirst, weightsSecond);

  return withFirst + secondDigit;
}

export function establishmentCnpj(index: number): string {
  return buildValidCnpj(String(100_000_000_000 + index).padStart(12, '0'));
}

export function establishmentSlug(index: number): string {
  return `load-establishment-${index}`;
}

export function establishmentCollaboratorEmail(index: number): string {
  return `load-establishment-${index}@nway.loadtest`;
}

export function customerEmail(index: number): string {
  return `load-customer-${index}@nway.loadtest`;
}

// Deterministic 8-digit postal codes — never resolved against the real
// postal-code API (see load-tests/setup/postal-code-stub-server.ts), so
// "real" here only means "passes PostalCode's format validation".
export function establishmentPostalCode(index: number): string {
  return String(10_000_000 + index).padStart(8, '0');
}

export function customerAddressPostalCode(
  customerIndex: number,
  addressIndex: number,
): string {
  // Must stay an 8-digit PostalCode (max 99_999_999) even for the large
  // sentinel indices the dedicated concurrency customers use (see
  // CONCURRENCY_* below) — multiplier of 10 keeps customerIndex safe up to
  // ~7.9M, and addressIndex is assumed < 10 (bulk default is 3,
  // CONCURRENCY_ADDRESS_COUNT is 6).
  return String(20_000_000 + customerIndex * 10 + addressIndex).padStart(8, '0');
}

// Base coordinates ~São Paulo, jittered deterministically per establishment
// so distance-based delivery-price tiers have something real to bite on
// against load-tests/setup/postal-code-stub-server.ts's own per-postal-code
// jitter (same algorithm, smaller radius here to keep establishments
// clustered while customers spread wider).
const BASE_LAT = -23.5505;
const BASE_LNG = -46.6333;

function hashToUnit(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 100_000;
  }
  return hash / 100_000 - 0.5; // [-0.5, 0.5)
}

export function establishmentCoordinates(index: number): {
  latitude: number;
  longitude: number;
} {
  return {
    latitude: BASE_LAT + hashToUnit(`lat-${index}`) * 0.2,
    longitude: BASE_LNG + hashToUnit(`lng-${index}`) * 0.2,
  };
}

// Deliberately overlapping vocabulary across establishments so `ILIKE`
// product search returns realistic, varied-cardinality result sets instead
// of either 0 or 1 match per term.
export const PRODUCT_CATEGORY_TERMS = [
  'Pizza',
  'Burger',
  'Sushi',
  'Suco',
  'Salada',
  'Sanduíche',
  'Pastel',
  'Bolo',
  'Refrigerante',
  'Massa',
];

const PRODUCT_MODIFIERS = [
  'Grande',
  'Pequeno',
  'Especial',
  'Artesanal',
  'Tradicional',
  'Vegano',
  'Picante',
  'Doce',
  'Combo',
  'Premium',
];

export function productName(establishmentIndex: number, productIndex: number): string {
  const term =
    PRODUCT_CATEGORY_TERMS[
      (establishmentIndex + productIndex) % PRODUCT_CATEGORY_TERMS.length
    ];
  const modifier =
    PRODUCT_MODIFIERS[
      (establishmentIndex * 7 + productIndex * 3) % PRODUCT_MODIFIERS.length
    ];
  return `${term} ${modifier} ${productIndex + 1}`;
}

export function categoryName(index: number): string {
  return PRODUCT_CATEGORY_TERMS[index % PRODUCT_CATEGORY_TERMS.length];
}

// --- Dedicated fixtures for the concurrency scripts -----------------------
// Isolated from the bulk establishments/customers/products above so
// re-running the bulk seed never invalidates state a concurrency script
// depends on (see load-tests/README.md).

export const CONCURRENCY_ESTABLISHMENT_SLUG = 'load-concurrency-establishment';
export const CONCURRENCY_ESTABLISHMENT_CNPJ = buildValidCnpj(
  String(800_000_000_001).padStart(12, '0'),
);
export const CONCURRENCY_COLLABORATOR_EMAIL =
  'load-concurrency-collaborator@nway.loadtest';
export const CONCURRENCY_ADDRESS_CUSTOMER_EMAIL =
  'load-concurrency-address@nway.loadtest';
export const CONCURRENCY_ADDRESS_COUNT = 6;
export const CONCURRENCY_FAVORITE_CUSTOMER_EMAIL =
  'load-concurrency-favorite@nway.loadtest';
export const CONCURRENCY_CANCEL_CUSTOMER_EMAIL =
  'load-concurrency-cancel@nway.loadtest';

export function concurrencyOrderCustomerEmail(index: number): string {
  return `load-concurrency-order-${index}@nway.loadtest`;
}
