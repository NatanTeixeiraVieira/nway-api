import { FindInfosByCnpjPresenter } from '@/core/reference/infra/presenters/find-infos-by-cnpj.presenter';

describe('FindInfosByCnpjPresenter unit tests', () => {
  const output = {
    corporateReason: 'TEST corporate reason',
  };

  it('should create a presenter with all properties from output', () => {
    const presenter = new FindInfosByCnpjPresenter(output);

    expect(presenter).toEqual({
      corporateReason: 'TEST corporate reason',
    });
  });

  it('should map only the required properties', () => {
    const presenter = new FindInfosByCnpjPresenter({
      ...output,
      test: 'extra property',
    } as any);

    expect(presenter).toEqual({
      corporateReason: 'TEST corporate reason',
    });
  });
});
