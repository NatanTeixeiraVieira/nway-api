import { CategoryErrorCodeApp } from '@/core/product-catalog/category/application/error/code/category-error-code-app';
import { CategoryOutput } from '@/core/product-catalog/category/application/outputs/category.output';
import { UpdateCategoryUseCase } from '@/core/product-catalog/category/application/usecases/update-category/update-category.usecase';
import { CategoryRepository } from '@/core/product-catalog/category/domain/repositories/category.repository';
import { CategoryDataBuilder } from '@/core/product-catalog/category/domain/testing/helpers/category-data-builder';
import {
  CollaboratorContext,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

describe('UpdateCategoryUseCase unit tests', () => {
  let sut: UpdateCategoryUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let categoryRepository: jest.Mocked<CategoryRepository>;
  let loggedUserService: jest.Mocked<LoggedUserService>;
  let categoryOutputMapper: { toOutput: jest.Mock };

  const makeCollaborator = (): CollaboratorContext => ({
    id: new Id().value,
    isEnabled: true,
    permissions: [],
    context: 'collaborator',
    establishmentId: new Id(),
  });

  const makeInput = () => ({
    id: new Id().value,
    name: 'New name',
  });

  beforeEach(() => {
    jest.clearAllMocks();

    uow = {
      start: jest.fn(),
      commit: jest.fn(),
      rollback: jest.fn(),
      getTransaction: jest.fn(),
      do: jest.fn(async (workFn) => await workFn()),
      addAggregateRoot: jest.fn(),
      addRootEntities: jest.fn().mockReturnValue([]),
    } as unknown as jest.Mocked<UnitOfWork>;

    categoryRepository = {
      existsByNameAndEstablishmentId: jest.fn(),
      findById: jest.fn(),
      update: jest.fn(),
    } as unknown as jest.Mocked<CategoryRepository>;

    loggedUserService = {
      getLoggedUser: jest.fn(),
      setLoggedUser: jest.fn(),
    } as unknown as jest.Mocked<LoggedUserService>;

    categoryOutputMapper = {
      toOutput: jest.fn(),
    };

    sut = new UpdateCategoryUseCase(
      uow,
      categoryRepository,
      loggedUserService,
      categoryOutputMapper as any,
    );
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('execute', () => {
    it('should update an existing category when there is no conflict', async () => {
      const input = makeInput();
      const collaborator = makeCollaborator();
      loggedUserService.getLoggedUser.mockReturnValue(collaborator);

      categoryRepository.existsByNameAndEstablishmentId.mockResolvedValueOnce(
        false,
      );

      const category = CategoryDataBuilder({
        id: input.id,
        name: 'Old name',
        establishmentId: collaborator.establishmentId,
      });

      jest.spyOn(category, 'update');

      categoryRepository.findById.mockResolvedValueOnce(category);

      const mappedOutput: CategoryOutput = category.toJSON();
      (categoryOutputMapper.toOutput as jest.Mock).mockReturnValue(
        mappedOutput,
      );

      const result = await sut.execute(input);

      expect(loggedUserService.getLoggedUser).toHaveBeenCalledWith(
        'collaborator',
      );
      expect(
        categoryRepository.existsByNameAndEstablishmentId,
      ).toHaveBeenCalledWith(
        input.name,
        collaborator.establishmentId,
        new Id(input.id),
      );
      expect(categoryRepository.findById).toHaveBeenCalledWith(
        new Id(input.id),
        collaborator.establishmentId,
      );
      expect(category.update).toHaveBeenCalledWith({
        name: input.name,
        updatedBy: new Id(collaborator.id),
      });
      expect(uow.do).toHaveBeenCalledTimes(1);
      expect(categoryRepository.update).toHaveBeenCalledWith(category);
      expect(categoryOutputMapper.toOutput).toHaveBeenCalledWith(category);
      expect(result).toEqual(mappedOutput);
      expect(category.name).toBe(input.name);
      expect(category.audit!.updatedBy).toEqual(new Id(collaborator.id));
    });

    it('should throw ConflictError when a different category with the same name exists', async () => {
      const input = makeInput();
      const collaborator = makeCollaborator();
      loggedUserService.getLoggedUser.mockReturnValue(collaborator);

      categoryRepository.existsByNameAndEstablishmentId.mockResolvedValueOnce(
        true,
      );

      await expect(sut.execute(input)).rejects.toThrow(
        new ConflictError(CategoryErrorCodeApp.CATEGORY_NAME_ALREADY_EXISTS),
      );

      expect(categoryRepository.findById).not.toHaveBeenCalled();
    });

    it('should throw ConflictError when the category to update is not found', async () => {
      const input = makeInput();
      const collaborator = makeCollaborator();
      loggedUserService.getLoggedUser.mockReturnValue(collaborator);

      categoryRepository.existsByNameAndEstablishmentId.mockResolvedValueOnce(
        false,
      );
      categoryRepository.findById.mockResolvedValueOnce(null);

      await expect(sut.execute(input)).rejects.toThrow(
        new ConflictError(CategoryErrorCodeApp.CATEGORY_NOT_FOUND),
      );
    });

    it('should throw UnauthorizedError when there is no logged user', async () => {
      const input = makeInput();
      loggedUserService.getLoggedUser.mockReturnValue(undefined as any);

      await expect(sut.execute(input)).rejects.toThrow(
        new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND),
      );
    });

    it('should propagate errors from repository methods', async () => {
      const input = makeInput();
      const collaborator = makeCollaborator();
      loggedUserService.getLoggedUser.mockReturnValue(collaborator);

      categoryRepository.existsByNameAndEstablishmentId.mockRejectedValueOnce(
        new Error('exists failure'),
      );

      await expect(sut.execute(input)).rejects.toThrow('exists failure');
    });

    it('should propagate errors thrown inside unit of work', async () => {
      const input = makeInput();
      const collaborator = makeCollaborator();
      loggedUserService.getLoggedUser.mockReturnValue(collaborator);

      categoryRepository.existsByNameAndEstablishmentId.mockResolvedValueOnce(
        false,
      );
      const category = CategoryDataBuilder({
        id: input.id,
        establishmentId: collaborator.establishmentId,
      });
      categoryRepository.findById.mockResolvedValueOnce(category);
      jest.spyOn(category, 'update');

      uow.do.mockRejectedValueOnce(new Error('uow error'));

      await expect(sut.execute(input)).rejects.toThrow('uow error');
    });
  });
});
