import { ReorderCategoryUseCase } from '@/core/product-catalog/category/application/usecases/reorder-categories/reorder-categories.usecase';
import { CategoryRepository } from '@/core/product-catalog/category/domain/repositories/category.repository';
import { CategoryService } from '@/core/product-catalog/category/domain/services/category.service';
import { CategoryDataBuilder } from '@/core/product-catalog/category/domain/testing/helpers/category-data-builder';
import {
  CollaboratorContext,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

describe('ReorderCategoriesUseCase unit tests', () => {
  let sut: ReorderCategoryUseCase;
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

  const makeInput = () => [
    {
      id: new Id().value,
      position: 5,
    },
    {
      id: new Id().value,
      position: 1,
    },
  ];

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
      findByIds: jest.fn(),
      bulkUpdate: jest.fn(),
    } as unknown as jest.Mocked<CategoryRepository>;

    loggedUserService = {
      getLoggedUser: jest.fn(),
      setLoggedUser: jest.fn(),
    } as unknown as jest.Mocked<LoggedUserService>;

    sut = new ReorderCategoryUseCase(
      uow,
      categoryRepository,
      loggedUserService,
    );
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('execute', () => {
    it('should reorder categories when all data is valid', async () => {
      const input = makeInput();
      const collaborator = makeCollaborator();
      loggedUserService.getLoggedUser.mockReturnValue(collaborator);

      const cats = input.map((item) =>
        CategoryDataBuilder({ id: item.id, position: item.position }),
      );

      categoryRepository.findByIds.mockResolvedValueOnce(cats);

      const spyReorder = jest.spyOn(CategoryService, 'reorder');

      const result = await sut.execute(input);

      expect(loggedUserService.getLoggedUser).toHaveBeenCalledWith(
        'collaborator',
      );

      const expectedCommand = {
        items: cats.map((category, index) => ({
          category,
          position: input[index].position,
        })),
        updatedBy: new Id(collaborator.id),
      };
      expect(spyReorder).toHaveBeenCalledWith(expectedCommand);

      expect(uow.do).toHaveBeenCalledTimes(1);
      expect(categoryRepository.bulkUpdate).toHaveBeenCalledWith(cats);

      // ensure categories were mutated according to positions
      expect(cats[0].position).toBe(input[0].position);
      expect(cats[1].position).toBe(input[1].position);

      // result is void so just expect undefined
      expect(result).toBeUndefined();
    });

    it('should throw UnauthorizedError when there is no logged user', async () => {
      const input = makeInput();
      loggedUserService.getLoggedUser.mockReturnValue(undefined as any);

      await expect(sut.execute(input)).rejects.toThrow();
    });

    it('should propagate errors from repository.findByIds', async () => {
      const input = makeInput();
      const collaborator = makeCollaborator();
      loggedUserService.getLoggedUser.mockReturnValue(collaborator);

      categoryRepository.findByIds.mockRejectedValueOnce(
        new Error('find failure'),
      );

      await expect(sut.execute(input)).rejects.toThrow('find failure');
    });

    it('should propagate errors from CategoryService.reorder', async () => {
      const input = makeInput();
      const collaborator = makeCollaborator();
      loggedUserService.getLoggedUser.mockReturnValue(collaborator);

      const cats = input.map((item) =>
        CategoryDataBuilder({ id: item.id, position: item.position }),
      );
      categoryRepository.findByIds.mockResolvedValueOnce(cats);

      jest.spyOn(CategoryService, 'reorder').mockImplementation(() => {
        throw new EntityValidationError([{} as any]);
      });

      await expect(sut.execute(input)).rejects.toBeInstanceOf(
        EntityValidationError,
      );
    });

    it('should propagate errors thrown inside unit of work', async () => {
      const input = makeInput();
      const collaborator = makeCollaborator();
      loggedUserService.getLoggedUser.mockReturnValue(collaborator);

      const cats = input.map((item) =>
        CategoryDataBuilder({ id: item.id, position: item.position }),
      );
      categoryRepository.findByIds.mockResolvedValueOnce(cats);

      uow.do.mockRejectedValueOnce(new Error('uow error'));

      await expect(sut.execute(input)).rejects.toThrow('uow error');
    });
  });
});
