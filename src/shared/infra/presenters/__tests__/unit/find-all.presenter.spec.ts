import { FindAllPresenter } from '@/shared/infra/presenters/find-all.presenter';

describe('FindAllPresenter unit tests', () => {
  const items = [{ test: 123 }];
  const meta = {
    totalItems: 10,
  };

  it('should create a presenter with all properties from output', () => {
    const presenter = new FindAllPresenter(items, meta);

    expect(presenter).toEqual({
      items,
      meta,
    });
  });
});
