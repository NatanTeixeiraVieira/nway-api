import { FindCitiesByStateOutput } from '@/core/reference/application/usecases/find-cities-by-state/find-cities-by-state.usecase';
import { FindAllCitiesByStatePresenter } from '@/core/reference/infra/presenters/find-cities-by-state.presenter';

describe('FindAllCitiesByStatePresenter unit tests', () => {
  it('should create a presenter with all properties from output', () => {
    const output: FindCitiesByStateOutput = {
      items: [
        {
          id: crypto.randomUUID(),
          name: 'Test name',
        },
      ],
      meta: {
        totalItems: 5,
      },
    };
    const presenter = new FindAllCitiesByStatePresenter(output);

    expect(presenter).toEqual(output);
  });

  it('should map only correct properties', () => {
    const item = {
      id: crypto.randomUUID(),
      name: 'Test name',
      extra: 'ext test',
    };

    const output = {
      items: [item],
      meta: {
        totalItems: 5,
      },
    };
    const presenter = new FindAllCitiesByStatePresenter(output);

    const { extra, ...rest } = item;
    expect(presenter).toEqual({ ...output, items: [rest] });
  });
});
