import { ReferenceErrorCodeApp } from '@/core/reference/application/errors/code/reference-error-code-app';
import { FindInfosByCnpjUseCase } from '@/core/reference/application/usecases/find-infos-by-cnpj/find-infos-by-cnpj.usecase';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { CnpjService } from '@/shared/application/services/cnpj.service';

describe('FindInfosByCnpjUseCase unit tests', () => {
  let sut: FindInfosByCnpjUseCase;
  let cnpjServiceMock: jest.Mocked<CnpjService>;
  const zipcodeInfosMock = {
    corporateReason: 'TEST CORPORATE REASON',
  };

  beforeEach(() => {
    cnpjServiceMock = {
      findInfosByCnpj: jest.fn().mockResolvedValue(zipcodeInfosMock),
    };
    sut = new FindInfosByCnpjUseCase(cnpjServiceMock);
  });

  it('should return postal code infos when found', async () => {
    const cnpj = '19964315000187';
    const output = await sut.execute({ cnpj: '19964315000187' });

    expect(output).toStrictEqual(zipcodeInfosMock);
    expect(cnpjServiceMock.findInfosByCnpj).toHaveBeenCalledWith(cnpj);
    expect(cnpjServiceMock.findInfosByCnpj).toHaveBeenCalledTimes(1);
  });

  it('should throw NotFoundError when postal code infos not found', async () => {
    cnpjServiceMock.findInfosByCnpj.mockResolvedValueOnce(null);

    await expect(sut.execute({ cnpj: '19964315000187' })).rejects.toThrow(
      new NotFoundError(ReferenceErrorCodeApp.CNPJ_NOT_FOUND),
    );
  });
});
