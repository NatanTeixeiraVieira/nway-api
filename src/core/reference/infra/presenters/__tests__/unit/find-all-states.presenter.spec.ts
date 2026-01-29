import { FindAllStatesOutput } from '@/core/reference/application/usecases/find-states/find-all-states.usecase';
import { FindAllStatesPresenter } from '@/core/reference/infra/presenters/find-all-states.presenter';

describe('FindAllStatesPresenter unit tests', () => {
  it('should create a presenter with all properties from output', () => {
    const output: FindAllStatesOutput = {
      items: [
        {
          id: crypto.randomUUID(),
          name: 'Test name',
          uf: 'TN',
        },
      ],
      meta: {
        totalItems: 5,
      },
    };
    const presenter = new FindAllStatesPresenter(output);

    expect(presenter).toEqual(output);
  });

  it('should map only correct properties', () => {
    const item = {
      id: crypto.randomUUID(),
      name: 'Test name',
      uf: 'TN',
      extra: 'ext test',
    };

    const output = {
      items: [item],
      meta: {
        totalItems: 5,
      },
    };
    const presenter = new FindAllStatesPresenter(output);

    const { extra, ...rest } = item;
    expect(presenter).toEqual({ ...output, items: [rest] });
  });
});
