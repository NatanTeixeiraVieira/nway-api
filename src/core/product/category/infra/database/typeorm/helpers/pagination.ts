import {
  Pagination,
  PaginationParams,
} from '@/shared/application/outputs/pagination';
import { ObjectLiteral, SelectQueryBuilder } from 'typeorm';

export async function paginate<T extends ObjectLiteral>(
  queryBuilder: SelectQueryBuilder<T>,
  { page, limit }: PaginationParams,
): Promise<Pagination<T>> {
  page = Math.max(page, 1);
  const itemsPerPage = Math.min(Math.max(limit, 1), 100);

  const skip = (page - 1) * limit;

  const [items, totalItems] = await queryBuilder
    .skip(skip)
    .take(limit)
    .getManyAndCount();

  return {
    items,
    meta: {
      totalItems,
      currentPage: page,
      itemCount: items.length,
      itemsPerPage,
      totalPages: Math.ceil(totalItems / limit),
    },
  };
}
