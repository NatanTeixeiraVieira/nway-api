type MetaOutput = {
  itemCount: number;
  totalItems: number;
  itemsPerPage: number;
  totalPages: number;
  currentPage: number;
};

export type PaginationOrderDirection = 'ASC' | 'DESC';

export type PaginationParams = {
  page: number;
  limit: number;
  orderBy?: string;
  orderDirection?: PaginationOrderDirection;
};

export type Pagination<T> = {
  items: T[];
  meta: MetaOutput;
};

export class PaginationOutputMapper {
  static toOutput<T>(items: T[], meta: MetaOutput): Pagination<T> {
    return {
      items: items,
      meta: meta,
    };
  }
}
