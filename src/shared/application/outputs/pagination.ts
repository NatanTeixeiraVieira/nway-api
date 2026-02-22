type MetaOutput = {
  itemCount: number;
  totalItems: number;
  itemsPerPage: number;
  totalPages: number;
  currentPage: number;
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
