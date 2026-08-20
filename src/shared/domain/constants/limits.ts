/**
 * Ceiling of the `numeric(10,2)` columns every monetary value is persisted in
 * (orders, order items). Values are computed server-side, so this is a guard
 * rail against an overflow reaching Postgres as a 500 rather than a rule a
 * user is expected to bump into.
 */
export const MAX_MONETARY_VALUE = 99_999_999.99;

/**
 * A single catalogue price. Deliberately well under MAX_MONETARY_VALUE so
 * that quantity × price still has room before the column ceiling.
 */
export const MAX_PRODUCT_PRICE = 999_999.99;

/**
 * Units of one product in a single cart/order line. Without a cap,
 * quantity × unitPrice overflows `numeric(10,2)` long before `integer` runs
 * out, turning a checkout into a 500.
 */
export const MAX_ITEM_QUANTITY = 999;

/** Money is stored with two decimal places; more would be silently rounded. */
export const MONETARY_DECIMAL_PLACES = 2;
