import { ReferenceErrorCodeApp } from '@/core/reference/application/errors/code/reference-error-code-app';
import { FindInfosByPostalCodeUseCase } from '@/core/reference/application/usecases/find-infos-by-postal-code/find-infos-by-postal-code.usecase';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { PostalCodeService } from '@/shared/application/services/postal-code.service';

describe('FindInfosByPostalCodeUseCase unit tests', () => {
  let sut: FindInfosByPostalCodeUseCase;
  let postalCodeServiceMock: jest.Mocked<PostalCodeService>;
  const zipcodeInfosMock = {
    postalCode: '01310100',
    uf: 'SP',
    state: 'São Paulo',
    city: 'São Paulo',
    neighborhood: 'Centro',
    street: 'Avenida Paulista',
    location: {
      coordinates: {
        longitude: '-46.6333',
        latitude: '-23.5505',
      },
    },
  };

  beforeEach(() => {
    postalCodeServiceMock = {
      findInfosByPostalCode: jest.fn().mockResolvedValue(zipcodeInfosMock),
    };
    sut = new FindInfosByPostalCodeUseCase(postalCodeServiceMock);
  });

  it('should return postal code infos when found', async () => {
    const postalCode = '01310100';
    const output = await sut.execute({ postalCode: '01310100' });

    expect(output).toStrictEqual(zipcodeInfosMock);
    expect(postalCodeServiceMock.findInfosByPostalCode).toHaveBeenCalledWith(
      postalCode,
    );
    expect(postalCodeServiceMock.findInfosByPostalCode).toHaveBeenCalledTimes(
      1,
    );
  });

  it('should throw NotFoundError when postal code infos not found', async () => {
    postalCodeServiceMock.findInfosByPostalCode.mockResolvedValueOnce(null);

    await expect(sut.execute({ postalCode: '01310100' })).rejects.toThrow(
      new NotFoundError(ReferenceErrorCodeApp.POSTAL_CODE_NOT_FOUND),
    );
  });
});
