type MetaFindAll = {
  totalItems: number;
};

export class FindAllPresenter<T> {
  items: T[];
  meta: MetaFindAll;

  constructor(items: T[], meta: MetaFindAll) {
    this.items = items;
    this.meta = {
      totalItems: meta.totalItems,
    };
  }
}
