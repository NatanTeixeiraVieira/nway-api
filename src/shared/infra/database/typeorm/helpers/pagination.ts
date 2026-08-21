import {
  Pagination,
  PaginationParams,
} from '@/shared/application/outputs/pagination';
import { ObjectLiteral, SelectQueryBuilder } from 'typeorm';

export const MAX_ITEMS_PER_PAGE = 100;

/**
 * Deep pagination is a slow query, not a feature: OFFSET makes Postgres walk
 * and discard every preceding row. Nothing legitimate pages this far.
 */
export const MAX_PAGE = 1000;

/**
 * Maps an API-facing sort key to the qualified column the query orders by.
 * Ordering is whitelist-driven precisely so a query-string value can never
 * reach the SQL.
 */
export type SortableColumns = Record<string, string>;

export async function paginate<T extends ObjectLiteral>(
  queryBuilder: SelectQueryBuilder<T>,
  { page, limit, orderBy, orderDirection }: PaginationParams,
  sortable?: SortableColumns,
): Promise<Pagination<T>> {
  const currentPage = Math.min(Math.max(page, 1), MAX_PAGE);
  const itemsPerPage = Math.min(Math.max(limit, 1), MAX_ITEMS_PER_PAGE);
  const skip = (currentPage - 1) * itemsPerPage;

  // `orderBy` used to be accepted, threaded through every use case, and then
  // silently dropped here - so sorting by query string never worked. It is
  // honoured now, but only for keys the caller explicitly declares sortable;
  // anything else leaves the query builder's own ordering untouched.
  const sortColumn = orderBy && sortable ? sortable[orderBy] : undefined;

  if (sortColumn) {
    queryBuilder.orderBy(sortColumn, orderDirection ?? 'ASC');
  }

  const [items, totalItems] = await queryBuilder
    .skip(skip)
    .take(itemsPerPage)
    .getManyAndCount();

  return {
    items,
    meta: {
      totalItems,
      currentPage,
      itemCount: items.length,
      itemsPerPage,
      totalPages: Math.ceil(totalItems / itemsPerPage),
    },
  };
}
