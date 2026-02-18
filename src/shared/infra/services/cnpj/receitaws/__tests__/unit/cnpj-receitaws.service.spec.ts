import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { HttpService } from '@/shared/application/services/http.service';
import { CnpjReceitawsService } from '../../cnpj-receitaws.service';

describe('CnpjReceitawsService unit tests', () => {
  let sut: CnpjReceitawsService;
  let httpService: jest.Mocked<HttpService>;
  let envConfigService: jest.Mocked<EnvConfigService>;

  beforeEach(() => {
    httpService = {
      get: jest.fn(),
    } as unknown as jest.Mocked<HttpService>;

    envConfigService = {
      getCnpjApiBaseUrl: jest.fn().mockReturnValue('https://api.cnpj.com'),
    } as unknown as jest.Mocked<EnvConfigService>;

    sut = new CnpjReceitawsService(httpService, envConfigService);
  });

  it('should call httpService.get with formatted cnpj and return legalName', async () => {
    const cnpj = '12.345.678/0001-90';
    const formattedCnpj = '12345678000190';
    const mockResponse = {
      data: {
        nome: 'Empresa Teste',
      },
    } as any;
    httpService.get.mockResolvedValue(mockResponse);

    const result = await sut.findInfosByCnpj(cnpj);

    expect(envConfigService.getCnpjApiBaseUrl).toHaveBeenCalledTimes(1);
    expect(httpService.get).toHaveBeenCalledTimes(1);
    expect(httpService.get).toHaveBeenCalledWith(
      `https://api.cnpj.com/${formattedCnpj}`,
    );
    expect(result).toStrictEqual({ legalName: 'Empresa Teste' });
  });

  it('should return null when response throws an error', async () => {
    const cnpj = '12.345.678/0001-90';
    const formattedCnpj = '12345678000190';
    httpService.get.mockRejectedValue(new Error());

    const result = await sut.findInfosByCnpj(cnpj);

    expect(envConfigService.getCnpjApiBaseUrl).toHaveBeenCalledTimes(1);
    expect(httpService.get).toHaveBeenCalledTimes(1);
    expect(httpService.get).toHaveBeenCalledWith(
      `https://api.cnpj.com/${formattedCnpj}`,
    );
    expect(result).toBeNull();
  });
});
