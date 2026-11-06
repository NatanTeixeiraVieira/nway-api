import { CollaboratorErrorCodeApp } from '@/core/establishment/collaborator/application/error/code/collaborator-error-code-app';
import { CollaboratorOutputMapper } from '@/core/establishment/collaborator/application/outputs/collaborator.output';
import { FindCollaboratorMeUseCase } from '@/core/establishment/collaborator/application/usecases/find-me/find-collaborator-me.usecase';
import { CollaboratorRepository } from '@/core/establishment/collaborator/domain/repositories/collaborator.repository';
import { CollaboratorDataBuilder } from '@/core/establishment/collaborator/domain/testing/helpers/collaborator-data-builder';
import { EstablishmentQuery } from '@/core/establishment/company/application/queries/establishment.query';
import { LoggedUserService } from '@/shared/application/auth/services/logged-user.service';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { Id } from '@/shared/domain/vos/id.vo';

describe('FindCollaboratorMeUseCase unit tests', () => {
  let sut: FindCollaboratorMeUseCase;
  let collaboratorRepository: jest.Mocked<CollaboratorRepository>;
  let establishmentQuery: jest.Mocked<EstablishmentQuery>;
  let loggedUserService: jest.Mocked<LoggedUserService>;

  const establishmentId = Id.ensure();
  const loggedUserId = Id.ensure();

  const loginAsCollaborator = () =>
    loggedUserService.getLoggedUser.mockReturnValue({
      id: loggedUserId.value,
      context: 'collaborator',
      establishmentId,
      isEnabled: true,
      roleName: 'Cashier',
      permissions: [],
    });

  beforeEach(() => {
    collaboratorRepository = {
      findById: jest.fn().mockResolvedValue(CollaboratorDataBuilder()),
    } as unknown as jest.Mocked<CollaboratorRepository>;

    establishmentQuery = {
      findEstablishmentSettings: jest.fn().mockResolvedValue({
        id: establishmentId.value,
        name: 'Motores Acoplados',
        description: null,
        slug: 'motores-acoplados',
      }),
    } as unknown as jest.Mocked<EstablishmentQuery>;

    loggedUserService = {
      getLoggedUser: jest.fn(),
    } as unknown as jest.Mocked<LoggedUserService>;

    sut = new FindCollaboratorMeUseCase(
      collaboratorRepository,
      establishmentQuery,
      loggedUserService,
      new CollaboratorOutputMapper(),
    );
  });

  it('should return the logged collaborator profile scoped by establishment', async () => {
    const collaborator = CollaboratorDataBuilder();
    collaboratorRepository.findById.mockResolvedValue(collaborator);
    loginAsCollaborator();

    const output = await sut.execute();

    expect(collaboratorRepository.findById).toHaveBeenCalledWith(
      loggedUserId,
      establishmentId,
    );
    expect(output.id).toEqual(collaborator.id);
    expect(output.name).toBe(collaborator.name);
    expect(output.email).toEqual(collaborator.email);
    expect(establishmentQuery.findEstablishmentSettings).toHaveBeenCalledWith(
      establishmentId,
    );
    expect(output.establishmentName).toBe('Motores Acoplados');
  });

  it('should return a null establishment name when the establishment is not found', async () => {
    establishmentQuery.findEstablishmentSettings.mockResolvedValue(null);
    loginAsCollaborator();

    const output = await sut.execute();

    expect(output.establishmentName).toBeNull();
  });

  it('should throw UnauthorizedError when there is no logged user', async () => {
    loggedUserService.getLoggedUser.mockReturnValue(undefined as never);

    await expect(sut.execute()).rejects.toBeInstanceOf(UnauthorizedError);
    expect(collaboratorRepository.findById).not.toHaveBeenCalled();
  });

  it('should throw NotFoundError when the collaborator does not exist', async () => {
    collaboratorRepository.findById.mockResolvedValue(null);
    loginAsCollaborator();

    await expect(sut.execute()).rejects.toMatchObject({
      constructor: NotFoundError,
      message: expect.stringContaining(
        CollaboratorErrorCodeApp.COLLABORATOR_NOT_FOUND,
      ),
    });
  });
});
