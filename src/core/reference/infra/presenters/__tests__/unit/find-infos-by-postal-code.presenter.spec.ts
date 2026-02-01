import { FindInfosByPostalCodePresenter } from '@/core/reference/infra/presenters/find-infos-by-postal-code.presenter';
import { Ufs } from '@/shared/application/mappers/state.mapper';

describe('FindInfosByPostalCodePresenter unit tests', () => {
  const output = {
    postalCode: '01310100',
    uf: 'SP' as Ufs,
    state: 'São Paulo State',
    city: 'São Paulo City',
    neighborhood: 'Centro',
    street: 'Avenida Paulista',
    location: {
      coordinates: {
        longitude: '-46.6333',
        latitude: '-23.5505',
      },
    },
  };

  it('should create a presenter with all properties from output', () => {
    const presenter = new FindInfosByPostalCodePresenter(output);

    expect(presenter).toEqual({
      state: 'São Paulo State',
      city: 'São Paulo City',
      neighborhood: 'Centro',
      street: 'Avenida Paulista',
    });
  });

  it('should map only the required properties', () => {
    const presenter = new FindInfosByPostalCodePresenter({
      ...output,
      test: 'extra property',
    } as any);

    expect(presenter).toEqual({
      state: 'São Paulo State',
      city: 'São Paulo City',
      neighborhood: 'Centro',
      street: 'Avenida Paulista',
    });
  });
});
