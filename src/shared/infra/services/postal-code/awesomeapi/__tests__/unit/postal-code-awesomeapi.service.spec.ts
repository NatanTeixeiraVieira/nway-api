import { PostalCodeAwesomeApiService } from '@/shared/infra/services/postal-code/awesomeapi/postal-code-awesomeapi.service';

describe('PostalCodeAwesomeApiService unit tests', () => {
  let sut: PostalCodeAwesomeApiService;
  let httpService: any;
  let envConfigService: any;

  beforeEach(() => {
    httpService = {
      get: jest.fn(),
    };
    envConfigService = {
      getPostalCodeApiBaseUrl: jest
        .fn()
        .mockReturnValue('https://api.postalCode.com'),
    };
    sut = new PostalCodeAwesomeApiService(httpService, envConfigService);
  });

  it('should call httpService.get with correct url and map response', async () => {
    const postalCode = '12345678';
    const mockApiUrl = 'https://api.postalCode.com';
    const mockResponse = {
      data: {
        cep: '12345678',
        address_type: 'Rua',
        address_name: 'Rua Teste',
        address: 'Rua Teste',
        state: 'SP',
        district: 'Centro',
        lat: '-23.55052',
        lng: '-46.633308',
        city: 'São Paulo',
        city_ibge: '3550308',
        ddd: '11',
      },
    };
    httpService.get.mockResolvedValue(mockResponse);

    // Mock StateMapper.ufToStateName
    const stateName = 'São Paulo';
    jest
      .spyOn(
        require('@/shared/application/mappers/state.mapper').StateMapper,
        'ufToStateName',
      )
      .mockReturnValue(stateName);

    const result = await sut.findInfosByPostalCode(postalCode);

    expect(envConfigService.getPostalCodeApiBaseUrl).toHaveBeenCalledTimes(1);
    expect(httpService.get).toHaveBeenCalledWith(`${mockApiUrl}/${postalCode}`);
    expect(result).toEqual({
      city: 'São Paulo',
      uf: 'SP',
      postalCode: '12345678',
      state: stateName,
      neighborhood: 'Centro',
      street: 'Rua Teste',
      location: {
        coordinates: {
          latitude: '-23.55052',
          longitude: '-46.633308',
        },
      },
    });
  });

  it('should propagate errors from httpService.get', async () => {
    const postalCode = '12345678';
    const error = new Error('Request failed');
    httpService.get.mockRejectedValue(error);
    const result = await sut.findInfosByPostalCode(postalCode);

    expect(result).toBeNull();
  });
});
