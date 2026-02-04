import { CollaboratorOutputMapper } from '@/core/establishment/collaborator/application/outputs/collaborator.output';
import { CheckEmailUseCase } from '@/core/establishment/collaborator/application/usecases/check-email/check-email.usecase';
import { Collaborator } from '@/core/establishment/collaborator/domain/entities/collaborator.aggregate';
import { CollaboratorErrorCode } from '@/core/establishment/collaborator/domain/repositories/collaborator-error-code';
import { CollaboratorRepository } from '@/core/establishment/collaborator/domain/repositories/collaborator.repository';
import { CollaboratorDataBuilder } from '@/core/establishment/collaborator/domain/testing/helpers/collaborator-data-builder';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';

describe('CheckEmailUseCase unit tests', () => {
  let sut: CheckEmailUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let collaboratorRepository: jest.Mocked<CollaboratorRepository>;
  let collaboratorOutputMapper: jest.Mocked<CollaboratorOutputMapper>;
  let authService: jest.Mocked<AuthService>;
  let collaboratorMock: Collaborator;
  let input: {
    email: string;
    checkEmailCode: string;
  };

  beforeEach(() => {
    collaboratorMock = CollaboratorDataBuilder();
    input = {
      email: 'email@test.com',
      checkEmailCode: '123456',
    };

    uow = {
      do: jest.fn(async (workFn) => await workFn(uow)),
      addAggregateRoot: jest.fn(),
      addRootEntities: jest.fn().mockReturnValue([]),
    } as unknown as jest.Mocked<UnitOfWork>;

    collaboratorRepository = {
      findByEmail: jest.fn().mockReturnValue(collaboratorMock),
      update: jest.fn(),
    } as unknown as jest.Mocked<CollaboratorRepository>;

    collaboratorOutputMapper = {
      toOutput: jest.fn((collaborator) => collaborator.toJSON()),
    } as unknown as jest.Mocked<CollaboratorOutputMapper>;

    authService = {
      checkEmail: jest.fn(),
    } as unknown as jest.Mocked<AuthService>;

    sut = new CheckEmailUseCase(
      uow,
      collaboratorRepository,
      collaboratorOutputMapper,
      authService,
    );
  });

  it('should check email', async () => {
    jest.spyOn(collaboratorMock, 'checkEmail').mockReturnValue();
    jest.spyOn(collaboratorMock, 'hasErrors').mockReturnValue(false);

    const output = await sut.execute(input);

    expect(output).toStrictEqual(collaboratorMock.toJSON());

    expect(collaboratorRepository.findByEmail).toHaveBeenCalledTimes(1);
    expect(collaboratorRepository.findByEmail).toHaveBeenCalledWith(
      input.email,
    );

    expect(collaboratorMock.checkEmail).toHaveBeenCalledTimes(1);
    expect(collaboratorMock.checkEmail).toHaveBeenCalledWith(
      input.checkEmailCode,
    );

    expect(collaboratorMock.hasErrors).toHaveBeenCalledTimes(1);

    expect(uow.do).toHaveBeenCalledTimes(1);
    expect(uow.do).toHaveBeenCalledWith(expect.any(Function));

    expect(collaboratorOutputMapper.toOutput).toHaveBeenCalledTimes(1);
    expect(collaboratorOutputMapper.toOutput).toHaveBeenCalledWith(
      collaboratorMock,
    );
  });

  it('should throw NotFoundError when collaborator is not found', async () => {
    collaboratorRepository.findByEmail.mockResolvedValue(null);

    await expect(sut.execute(input)).rejects.toThrow(
      new NotFoundError(CollaboratorErrorCode.COLLABORATOR_NOT_FOUND),
    );
  });

  it('should throw EntityValidationError when entity has error', async () => {
    jest.spyOn(collaboratorMock, 'hasErrors').mockReturnValue(true);
    jest
      .spyOn(collaboratorMock.notification, 'toJSON')
      .mockReturnValue([{ verifyEmailCode: ['Invalid verifyEmailCode'] }]);

    await expect(sut.execute(input)).rejects.toThrow(EntityValidationError);
  });
});
