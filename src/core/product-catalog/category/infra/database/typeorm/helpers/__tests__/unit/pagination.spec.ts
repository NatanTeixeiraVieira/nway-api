import { paginate } from '@/core/product-catalog/category/infra/database/typeorm/helpers/pagination';
import { PaginationParams } from '@/shared/application/outputs/pagination';

class FakeQueryBuilder<T> {
  private data: T[];
  private _skip = 0;
  private _take = 0;

  constructor(data: T[]) {
    this.data = data;
  }

  skip(skip: number) {
    this._skip = skip;
    return this;
  }

  take(take: number) {
    this._take = take;
    return this;
  }

  async getManyAndCount(): Promise<[T[], number]> {
    const items = this.data.slice(this._skip, this._skip + this._take);
    return [items, this.data.length];
  }
}

describe('paginate unit tests', () => {
  const items = Array.from({ length: 45 }, (_, i) => ({ id: i + 1 }));

  it('returns correct pagination metadata for a normal request', async () => {
    const qb = new FakeQueryBuilder(items);
    const params: PaginationParams = { page: 2, limit: 10 };

    const result = await paginate(qb as any, params);

    expect(result.items).toHaveLength(10);
    expect(result.meta).toEqual({
      totalItems: 45,
      currentPage: 2,
      itemCount: 10,
      itemsPerPage: 10,
      totalPages: 5,
    });
  });

  it('clamps page to at least 1', async () => {
    const qb = new FakeQueryBuilder(items);
    const params: PaginationParams = { page: 0, limit: 10 };

    const result = await paginate(qb as any, params);
    expect(result.meta.currentPage).toBe(1);
  });

  it('enforces minimum limit of 1 and maximum of 100 (itemsPerPage only)', async () => {
    const qbLow = new FakeQueryBuilder(items);
    const resultLow = await paginate(qbLow as any, { page: 1, limit: 0 });
    expect(resultLow.meta.itemsPerPage).toBe(1);
    expect(resultLow.items).toHaveLength(0);
    expect(resultLow.meta.totalPages).toBe(Infinity);

    const qbHigh = new FakeQueryBuilder(items);
    const resultHigh = await paginate(qbHigh as any, { page: 1, limit: 1000 });
    expect(resultHigh.meta.itemsPerPage).toBe(100);
    expect(resultHigh.items).toHaveLength(45);
  });

  it('correctly handles last page with fewer items', async () => {
    const qb = new FakeQueryBuilder(items);
    const params: PaginationParams = { page: 5, limit: 10 };

    const result = await paginate(qb as any, params);
    expect(result.items).toHaveLength(5);
    expect(result.meta.itemCount).toBe(5);
    expect(result.meta.totalPages).toBe(5);
  });
});
