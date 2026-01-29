import { FindCitiesByStateUseCase } from '@/core/reference/application/usecases/find-cities-by-state/find-cities-by-state.usecase';
import { CityQuery } from '@/shared/application/queries/city.query';

describe('FindCitiesByStateUseCase unit tests', () => {
  let sut: FindCitiesByStateUseCase;
  let cityQueryMock: jest.Mocked<CityQuery>;
  const statesMock = [
    [
      {
        id: crypto.randomUUID(),
        name: 'state',
      },
      {
        id: crypto.randomUUID(),
        name: 'state2',
      },
    ],
    2,
  ];

  beforeEach(() => {
    cityQueryMock = {
      findAllByStateId: jest.fn().mockResolvedValue(statesMock),
    } as unknown as jest.Mocked<CityQuery>;

    sut = new FindCitiesByStateUseCase(cityQueryMock);
  });

  it('should return states when found', async () => {
    const stateId = crypto.randomUUID();
    const output = await sut.execute({ stateId });

    expect(output).toStrictEqual({
      items: statesMock[0],
      meta: {
        totalItems: statesMock[1],
      },
    });
    expect(cityQueryMock.findAllByStateId).toHaveBeenCalledWith(stateId);
    expect(cityQueryMock.findAllByStateId).toHaveBeenCalledTimes(1);
  });

  it('should return empty array when states are not found', async () => {
    const stateId = crypto.randomUUID();

    cityQueryMock.findAllByStateId.mockResolvedValueOnce([[], 0]);

    const output = await sut.execute({ stateId });

    expect(output).toStrictEqual({
      items: [],
      meta: {
        totalItems: 0,
      },
    });

    expect(cityQueryMock.findAllByStateId).toHaveBeenCalledWith(stateId);
    expect(cityQueryMock.findAllByStateId).toHaveBeenCalledTimes(1);
  });
});
