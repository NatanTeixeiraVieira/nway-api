import { FindAllStatesUseCase } from '@/core/reference/application/usecases/find-states/find-all-states.usecase';
import { StateQuery } from '@/shared/application/queries/state.query';

describe('FindAllStatesUseCase unit tests', () => {
  let sut: FindAllStatesUseCase;
  let stateQueryMock: jest.Mocked<StateQuery>;
  const zipcodeInfosMock = [
    [
      {
        id: crypto.randomUUID(),
        name: 'Test',
        uf: 'TS',
      },
      {
        id: crypto.randomUUID(),
        name: 'Test2',
        uf: 'TE',
      },
    ],
    2,
  ];

  beforeEach(() => {
    stateQueryMock = {
      findAll: jest.fn().mockResolvedValue(zipcodeInfosMock),
    } as unknown as jest.Mocked<StateQuery>;

    sut = new FindAllStatesUseCase(stateQueryMock);
  });

  it('should return states when found', async () => {
    const output = await sut.execute();

    expect(output).toStrictEqual({
      items: zipcodeInfosMock[0],
      meta: {
        totalItems: zipcodeInfosMock[1],
      },
    });
    expect(stateQueryMock.findAll).toHaveBeenCalledWith();
    expect(stateQueryMock.findAll).toHaveBeenCalledTimes(1);
  });

  it('should return empty array when states are not found', async () => {
    stateQueryMock.findAll.mockResolvedValueOnce([[], 0]);

    const output = await sut.execute();

    expect(output).toStrictEqual({
      items: [],
      meta: {
        totalItems: 0,
      },
    });

    expect(stateQueryMock.findAll).toHaveBeenCalledWith();
    expect(stateQueryMock.findAll).toHaveBeenCalledTimes(1);
  });
});
