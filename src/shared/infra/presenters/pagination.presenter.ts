type MetaPresenter = {
  itemCount: number;
  totalItems: number;
  itemsPerPage: number;
  totalPages: number;
  currentPage: number;
};

export class PaginationPresenter<T> {
  items: T[];
  meta: MetaPresenter;

  constructor(
    paginated: PaginationPresenter<T>,
    ItemClass: new (item: T) => T,
  ) {
    this.items = paginated.items.map((item) => new ItemClass(item));
    this.meta = paginated.meta;
  }
}
