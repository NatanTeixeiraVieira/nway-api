import { CategoryErrorCodeApp } from '@/core/product-catalog/category/application/error/code/category-error-code-app';
import { CategoryOutput } from '@/core/product-catalog/category/application/outputs/category.output';
import { CreateCategoryUseCase } from '@/core/product-catalog/category/application/usecases/create-category/create-category.usecase';
import { Category } from '@/core/product-catalog/category/domain/entities/category.aggregate';
import { CategoryRepository } from '@/core/product-catalog/category/domain/repositories/category.repository';
import { CategoryDataBuilder } from '@/core/product-catalog/category/domain/testing/helpers/category-data-builder';
import {
  CollaboratorContext,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

describe('CreateCategoryUseCase unit tests', () => {
  let sut: CreateCategoryUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let categoryRepository: jest.Mocked<CategoryRepository>;
  let loggedUserService: jest.Mocked<LoggedUserService>;
  let categoryOutputMapper: { toOutput: jest.Mock };

  const makeCollaborator = (): CollaboratorContext => ({
    id: Id.ensure().value,
    isEnabled: true,
    permissions: [],
    context: 'collaborator',
    establishmentId: new Id(),
  });

  const createInput = () => ({
    name: 'Minha categoria',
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
      findLastPositionByEstablishment: jest.fn(),
      create: jest.fn(),
    } as unknown as jest.Mocked<CategoryRepository>;

    loggedUserService = {
      getLoggedUser: jest.fn().mockReturnValue({
        establishmentId: Id.ensure().value,
        id: Id.ensure().value,
      }),
      setLoggedUser: jest.fn(),
    } as unknown as jest.Mocked<LoggedUserService>;

    categoryOutputMapper = {
      toOutput: jest.fn(),
    };

    sut = new CreateCategoryUseCase(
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
    it('should create a new category when none exists', async () => {
      const input = createInput();
      const collaborator = makeCollaborator();
      loggedUserService.getLoggedUser.mockReturnValue(collaborator);

      categoryRepository.existsByNameAndEstablishmentId.mockResolvedValueOnce(
        false,
      );
      categoryRepository.findLastPositionByEstablishment.mockResolvedValueOnce(
        null,
      );

      const category = CategoryDataBuilder({
        name: input.name,
        establishmentId: collaborator.establishmentId,
      });

      jest.spyOn(Category, 'create').mockReturnValue(category);
      jest.spyOn(category, 'hasErrors').mockReturnValue(false);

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
      ).toHaveBeenCalledWith(input.name, collaborator.establishmentId);
      expect(
        categoryRepository.findLastPositionByEstablishment,
      ).toHaveBeenCalledWith(collaborator.establishmentId);
      expect(uow.do).toHaveBeenCalledTimes(1);
      expect(categoryRepository.create).toHaveBeenCalledWith(category);
      expect(categoryOutputMapper.toOutput).toHaveBeenCalledWith(category);
      expect(result).toEqual(mappedOutput);
    });

    it('should use the position of the last category when present', async () => {
      const input = createInput();
      const collaborator = makeCollaborator();
      loggedUserService.getLoggedUser.mockReturnValue(collaborator);

      const last = CategoryDataBuilder({
        name: 'existente',
        establishmentId: collaborator.establishmentId,
        position: 5, // simulate existing position
      });

      categoryRepository.existsByNameAndEstablishmentId.mockResolvedValueOnce(
        false,
      );
      categoryRepository.findLastPositionByEstablishment.mockResolvedValueOnce(
        last,
      );

      const category = CategoryDataBuilder({
        name: input.name,
        establishmentId: collaborator.establishmentId,
        position: (last.position ?? 0) + 1, // create with incremented position
      });
      jest.spyOn(Category, 'create').mockReturnValue(category);
      jest.spyOn(category, 'hasErrors').mockReturnValue(false);

      const mappedOutput: CategoryOutput = category.toJSON();
      (categoryOutputMapper.toOutput as jest.Mock).mockReturnValue(
        mappedOutput,
      );

      const result = await sut.execute(input);

      expect(
        categoryRepository.findLastPositionByEstablishment,
      ).toHaveBeenCalledWith(collaborator.establishmentId);
      expect(categoryRepository.create).toHaveBeenCalledWith(category);
      expect(result).toEqual(mappedOutput);
    });

    it('should throw ConflictError when category already exists', async () => {
      const input = createInput();
      const collaborator = makeCollaborator();
      loggedUserService.getLoggedUser.mockReturnValue(collaborator);

      categoryRepository.existsByNameAndEstablishmentId.mockResolvedValueOnce(
        true,
      );

      await expect(sut.execute(input)).rejects.toThrow(
        new ConflictError(CategoryErrorCodeApp.CATEGORY_ALREADY_EXISTS),
      );

      expect(categoryRepository.create).not.toHaveBeenCalled();
    });

    it('should propagate errors from repository methods', async () => {
      const input = createInput();
      const collaborator = makeCollaborator();
      loggedUserService.getLoggedUser.mockReturnValue(collaborator);

      categoryRepository.existsByNameAndEstablishmentId.mockRejectedValueOnce(
        new Error('fail exists'),
      );

      await expect(sut.execute(input)).rejects.toThrow('fail exists');
    });

    it('should propagate errors thrown inside unit of work', async () => {
      const input = createInput();
      const collaborator = makeCollaborator();
      loggedUserService.getLoggedUser.mockReturnValue(collaborator);

      categoryRepository.existsByNameAndEstablishmentId.mockResolvedValueOnce(
        false,
      );
      categoryRepository.findLastPositionByEstablishment.mockResolvedValueOnce(
        null,
      );

      const category = CategoryDataBuilder({
        name: input.name,
        establishmentId: collaborator.establishmentId,
      });
      jest.spyOn(Category, 'create').mockReturnValue(category);
      jest.spyOn(category, 'hasErrors').mockReturnValue(false);

      uow.do.mockRejectedValueOnce(new Error('uow error'));

      await expect(sut.execute(input)).rejects.toThrow('uow error');
    });
  });
});
