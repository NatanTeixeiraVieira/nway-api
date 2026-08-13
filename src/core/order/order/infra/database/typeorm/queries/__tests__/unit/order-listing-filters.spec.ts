import { OrderListingFilters } from '@/core/order/order/infra/database/typeorm/queries/order-listing-filters';

describe('OrderListingFilters unit tests', () => {
  it('should include finished orders and canceled orders (regardless of their preserved status) in the "history" condition', () => {
    expect(OrderListingFilters.isFinalCondition(true)).toBe(
      '(status.isFinal = true OR o.canceledAt IS NOT NULL)',
    );
  });

  it('should exclude canceled orders from the "active" condition even when their preserved status is not final', () => {
    expect(OrderListingFilters.isFinalCondition(false)).toBe(
      'status.isFinal = false AND o.canceledAt IS NULL',
    );
  });

  it('should narrow the "history" condition to canceled orders only when canceled=true', () => {
    expect(OrderListingFilters.isFinalCondition(true, true)).toBe(
      'o.canceledAt IS NOT NULL',
    );
  });

  it('should narrow the "history" condition to delivered (non-canceled) orders only when canceled=false', () => {
    expect(OrderListingFilters.isFinalCondition(true, false)).toBe(
      'status.isFinal = true AND o.canceledAt IS NULL',
    );
  });

  it('should ignore the canceled narrowing when isFinal=false', () => {
    expect(OrderListingFilters.isFinalCondition(false, true)).toBe(
      'status.isFinal = false AND o.canceledAt IS NULL',
    );
  });
});
