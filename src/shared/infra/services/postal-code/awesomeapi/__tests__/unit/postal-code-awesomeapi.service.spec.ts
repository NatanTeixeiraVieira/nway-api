import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { ServiceUnavailableError } from '@/shared/application/errors/service-unavailable-error';
import { HttpService } from '@/shared/application/services/http.service';
import { PostalCodeAwesomeApiService } from '@/shared/infra/services/postal-code/awesomeapi/postal-code-awesomeapi.service';
import { Logger } from '@nestjs/common';
import { AxiosError, AxiosHeaders } from 'axios';

const axiosError = (status?: number, code?: string) =>
  new AxiosError(
    'request failed',
    code,
    undefined,
    undefined,
    status === undefined
      ? undefined
      : {
          status,
          statusText: '',
          data: {},
          headers: {},
          config: { headers: new AxiosHeaders() },
        },
  );

describe('PostalCodeAwesomeApiService unit tests', () => {
  let sut: PostalCodeAwesomeApiService;
  let httpService: jest.Mocked<HttpService>;
  let loggerError: jest.SpyInstance;

  beforeEach(() => {
    httpService = {
      get: jest.fn(),
    } as unknown as jest.Mocked<HttpService>;

    const envConfigService = {
      getPostalCodeApiBaseUrl: jest
        .fn()
        .mockReturnValue('https://cep.example.com/json'),
      getPostalCodeApiKey: jest.fn().mockReturnValue('some-api-key'),
    } as unknown as jest.Mocked<EnvConfigService>;

    loggerError = jest.spyOn(Logger.prototype, 'error').mockImplementation();

    sut = new PostalCodeAwesomeApiService(httpService, envConfigService);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should map the API payload when the postal code exists', async () => {
    httpService.get.mockResolvedValueOnce({
      data: {
        cep: '01310100',
        state: 'SP',
        district: 'Bela Vista',
        address: 'Avenida Paulista',
        city: 'São Paulo',
        lat: '-23.56',
        lng: '-46.65',
      },
      status: 200,
      statusText: 'OK',
      headers: {},
    });

    await expect(sut.findInfosByPostalCode('01310100')).resolves.toEqual({
      city: 'São Paulo',
      uf: 'SP',
      postalCode: '01310100',
      state: 'São Paulo',
      neighborhood: 'Bela Vista',
      street: 'Avenida Paulista',
      location: { coordinates: { latitude: '-23.56', longitude: '-46.65' } },
    });
  });

  it.each([400, 404])(
    'should return null without logging an error when the API answers %s (invalid postal code)',
    async (status) => {
      httpService.get.mockRejectedValueOnce(axiosError(status));

      await expect(sut.findInfosByPostalCode('00000000')).resolves.toBeNull();

      expect(loggerError).not.toHaveBeenCalled();
    },
  );

  it.each([
    ['a timeout', axiosError(undefined, 'ECONNABORTED')],
    ['no response', axiosError(undefined, 'ECONNREFUSED')],
    ['a 5xx response', axiosError(503)],
    ['a rate limit response', axiosError(429)],
  ])('should log and throw ServiceUnavailableError on %s', async (_, error) => {
    httpService.get.mockRejectedValueOnce(error);

    await expect(sut.findInfosByPostalCode('01310100')).rejects.toThrow(
      new ServiceUnavailableError(ErrorCodeApp.POSTAL_CODE_SERVICE_UNAVAILABLE),
    );

    expect(loggerError).toHaveBeenCalledTimes(1);
  });
});
