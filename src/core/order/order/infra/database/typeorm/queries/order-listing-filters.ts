export class OrderListingFilters {
  static isFinalCondition(isFinal: boolean, canceled?: boolean): string {
    if (!isFinal) {
      return 'status.isFinal = false AND o.canceledAt IS NULL';
    }

    if (canceled === true) {
      return 'o.canceledAt IS NOT NULL';
    }

    if (canceled === false) {
      return 'status.isFinal = true AND o.canceledAt IS NULL';
    }

    return '(status.isFinal = true OR o.canceledAt IS NOT NULL)';
  }
}
