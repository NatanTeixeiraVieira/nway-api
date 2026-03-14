import { VinculateProductInCategoryService } from '@/core/product-catalog/category/application/services/vinculate-product-in-category.service';
import { CategoryProducts } from '@/core/product-catalog/category/domain/entities/category-products.entity';
import { CategoryRepository } from '@/core/product-catalog/category/domain/repositories/category.repository';
import { CategoryDataBuilder } from '@/core/product-catalog/category/domain/testing/helpers/category-data-builder';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { Id } from '@/shared/domain/vos/id.vo';

describe('VinculateProductInCategoryService unit tests', () => {
  let sut: VinculateProductInCategoryService;
  let mockCategoryRepository: jest.Mocked<CategoryRepository>;
  let mockLoggedUserService: jest.Mocked<LoggedUserService>;

  beforeEach(() => {
    jest.clearAllMocks();

    mockCategoryRepository = {
      findByIds: jest.fn(),
      bulkUpdate: jest.fn(),
    } as any;

    mockLoggedUserService = {
      getLoggedUser: jest.fn(),
    } as any;

    sut = new VinculateProductInCategoryService(
      mockCategoryRepository,
      mockLoggedUserService,
    );
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('vinculate', () => {
    it('should vinculate product in categories successfully', async () => {
      const establishmentId = new Id();
      const productId = new Id();
      const categoryId1 = new Id();
      const categoryId2 = new Id();
      const loggedUser = {
        context: 'collaborator' as const,
        establishmentId,
        id: 'user-id',
        isEnabled: true,
        permissions: [],
      };

      const category1 = CategoryDataBuilder({
        id: categoryId1.value,
        establishmentId,
        products: [],
      });
      const category2 = CategoryDataBuilder({
        id: categoryId2.value,
        establishmentId,
        products: [],
      });

      mockLoggedUserService.getLoggedUser.mockReturnValue(loggedUser);
      mockCategoryRepository.findByIds.mockResolvedValue([
        category1,
        category2,
      ]);

      await sut.vinculate({
        productId,
        categories: [{ id: categoryId1 }, { id: categoryId2 }],
      });

      expect(mockLoggedUserService.getLoggedUser).toHaveBeenCalledWith(
        Contexts.COLLABORATOR,
      );
      expect(mockCategoryRepository.findByIds).toHaveBeenCalledWith(
        [categoryId1, categoryId2],
        establishmentId,
      );
      expect(mockCategoryRepository.bulkUpdate).toHaveBeenCalledWith([
        category1,
        category2,
      ]);
      expect(category1.products).toHaveLength(1);
      expect(category1.products[0].productId).toEqual(productId);
      expect(category1.products[0].position).toBe(1);
      expect(category2.products).toHaveLength(1);
      expect(category2.products[0].productId).toEqual(productId);
      expect(category2.products[0].position).toBe(1);
    });

    it('should set correct position when category has existing products', async () => {
      const establishmentId = new Id();
      const productId = new Id();
      const categoryId = new Id();
      const loggedUser = {
        context: 'collaborator' as const,
        establishmentId,
        id: 'user-id',
        isEnabled: true,
        permissions: [],
      };

      const existingProduct = new CategoryProducts({
        position: 1,
        productId: new Id(),
        audit: {
          createdAt: new Date(),
          createdBy: new Id(),
        },
      });

      const category = CategoryDataBuilder({
        id: categoryId.value,
        establishmentId,
        products: [existingProduct],
      });

      mockLoggedUserService.getLoggedUser.mockReturnValue(loggedUser);
      mockCategoryRepository.findByIds.mockResolvedValue([category]);

      await sut.vinculate({
        productId,
        categories: [{ id: categoryId }],
      });

      expect(category.products).toHaveLength(2);
      expect(category.products[1].productId).toEqual(productId);
      expect(category.products[1].position).toBe(2);
    });

    it('should throw NotFoundError if some categories are not found', async () => {
      const establishmentId = new Id();
      const productId = new Id();
      const categoryId1 = new Id();
      const categoryId2 = new Id();
      const categoryId3 = new Id();
      const loggedUser = {
        context: 'collaborator' as const,
        establishmentId,
        id: 'user-id',
        isEnabled: true,
        permissions: [],
      };

      const category1 = CategoryDataBuilder({
        id: categoryId1.value,
        establishmentId,
        products: [],
      });

      mockLoggedUserService.getLoggedUser.mockReturnValue(loggedUser);
      mockCategoryRepository.findByIds.mockResolvedValue([category1]); // Only one found

      await expect(
        sut.vinculate({
          productId,
          categories: [
            { id: categoryId1 },
            { id: categoryId2 },
            { id: categoryId3 },
          ],
        }),
      ).rejects.toThrow(NotFoundError);

      expect(mockLoggedUserService.getLoggedUser).toHaveBeenCalledWith(
        Contexts.COLLABORATOR,
      );
      expect(mockCategoryRepository.findByIds).toHaveBeenCalledWith(
        [categoryId1, categoryId2, categoryId3],
        establishmentId,
      );
      expect(mockCategoryRepository.bulkUpdate).not.toHaveBeenCalled();
    });
  });
});
