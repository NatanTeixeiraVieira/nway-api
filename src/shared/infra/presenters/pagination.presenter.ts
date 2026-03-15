type MetaPresenter = {
  itemCount: number;
  totalItems: number;
  itemsPerPage: number;
  totalPages: number;
  currentPage: number;
};

export type PaginatedInput<T> = {
  items: T[];
  meta: MetaPresenter;
};

export class PaginationPresenter<
  TOutput,
  TInput extends PaginatedInput<unknown> = PaginatedInput<TOutput>,
> {
  items: TOutput[];
  meta: MetaPresenter;

  constructor(
    paginated: TInput,
    ItemClass: new (item: TInput['items'][number]) => TOutput,
  ) {
    this.items = paginated.items.map((item) => new ItemClass(item));
    this.meta = paginated.meta;
  }
}
