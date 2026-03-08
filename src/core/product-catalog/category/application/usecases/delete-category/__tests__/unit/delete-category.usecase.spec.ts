import { CategoryErrorCodeApp } from '@/core/product-catalog/category/application/error/code/category-error-code-app';
import { DeleteCategoryUseCase } from '@/core/product-catalog/category/application/usecases/delete-category/delete-category.usecase';
import { CategoryRepository } from '@/core/product-catalog/category/domain/repositories/category.repository';
import { CategoryDataBuilder } from '@/core/product-catalog/category/domain/testing/helpers/category-data-builder';
import {
  CollaboratorContext,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

describe('DeleteCategoryUseCase unit tests', () => {
  let sut: DeleteCategoryUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let categoryRepository: jest.Mocked<CategoryRepository>;
  let loggedUserService: jest.Mocked<LoggedUserService>;

  const makeCollaborator = (): CollaboratorContext => ({
    id: new Id().value,
    isEnabled: true,
    permissions: [],
    context: 'collaborator',
    establishmentId: new Id(),
  });

  const makeInput = () => ({
    id: new Id().value,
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
      findById: jest.fn(),
      delete: jest.fn(),
    } as unknown as jest.Mocked<CategoryRepository>;

    loggedUserService = {
      getLoggedUser: jest.fn(),
      setLoggedUser: jest.fn(),
    } as unknown as jest.Mocked<LoggedUserService>;

    sut = new DeleteCategoryUseCase(uow, categoryRepository, loggedUserService);
  });

  describe('execute', () => {
    it('should throw UnauthorizedError when there is no logged user', async () => {
      const input = makeInput();
      loggedUserService.getLoggedUser.mockReturnValue(undefined as any);

      await expect(sut.execute(input)).rejects.toThrow(
        new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND),
      );
    });

    it('should delete an existing category when it exists', async () => {
      const input = makeInput();
      const collaborator = makeCollaborator();
      loggedUserService.getLoggedUser.mockReturnValue(collaborator);

      const category = CategoryDataBuilder({
        id: input.id,
        establishmentId: collaborator.establishmentId,
      });
      jest.spyOn(category, 'delete');

      categoryRepository.findById.mockResolvedValueOnce(category);

      await sut.execute(input);

      expect(loggedUserService.getLoggedUser).toHaveBeenCalledWith(
        'collaborator',
      );
      expect(categoryRepository.findById).toHaveBeenCalledWith(
        new Id(input.id),
        collaborator.establishmentId,
      );
      expect(category.delete).toHaveBeenCalledWith({
        deletedBy: new Id(collaborator.id),
      });
      expect(uow.do).toHaveBeenCalledTimes(1);
      expect(categoryRepository.delete).toHaveBeenCalledWith(category);
      expect(category.audit!.deletedBy).toEqual(new Id(collaborator.id));
    });

    it('should throw NotFoundError when category does not exist', async () => {
      const input = makeInput();
      const collaborator = makeCollaborator();
      loggedUserService.getLoggedUser.mockReturnValue(collaborator);

      categoryRepository.findById.mockResolvedValueOnce(null);

      await expect(sut.execute(input)).rejects.toThrow(
        new NotFoundError(CategoryErrorCodeApp.CATEGORY_NOT_FOUND),
      );
    });

    it('should throw EntityValidationError when entity has validation errors after delete', async () => {
      const input = makeInput();
      const collaborator = makeCollaborator();
      loggedUserService.getLoggedUser.mockReturnValue(collaborator);

      const category = CategoryDataBuilder({
        id: input.id,
        establishmentId: collaborator.establishmentId,
      });

      categoryRepository.findById.mockResolvedValueOnce(category);
      jest.spyOn(category, 'delete');
      category.hasErrors = jest.fn().mockReturnValueOnce(true);
      (category.notification.toJSON as jest.Mock) = jest
        .fn()
        .mockReturnValueOnce({ any: ['error'] });

      await expect(sut.execute(input)).rejects.toThrow(EntityValidationError);

      expect(category.delete).toHaveBeenCalledWith({
        deletedBy: new Id(collaborator.id),
      });
    });

    it('should propagate errors from repository methods', async () => {
      const input = makeInput();
      const collaborator = makeCollaborator();
      loggedUserService.getLoggedUser.mockReturnValue(collaborator);

      categoryRepository.findById.mockRejectedValueOnce(
        new Error('find failure'),
      );

      await expect(sut.execute(input)).rejects.toThrow('find failure');
    });

    it('should propagate errors thrown inside unit of work', async () => {
      const input = makeInput();
      const collaborator = makeCollaborator();
      loggedUserService.getLoggedUser.mockReturnValue(collaborator);

      const category = CategoryDataBuilder({
        id: input.id,
        establishmentId: collaborator.establishmentId,
      });
      categoryRepository.findById.mockResolvedValueOnce(category);

      uow.do.mockRejectedValueOnce(new Error('uow error'));

      await expect(sut.execute(input)).rejects.toThrow('uow error');
    });
  });
});
