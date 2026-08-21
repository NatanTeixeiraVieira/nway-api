import {
  CategoryQuery,
  FindCategoriesPaginated,
  FindCategoryProducts,
  FindPublicCategory,
} from '@/core/product-catalog/category/application/queries/category.query';
import { paginate } from '@/shared/infra/database/typeorm/helpers/pagination';
import { CategoryProductsSchema } from '@/core/product-catalog/category/infra/database/typeorm/schemas/category-products.schema';
import { CategorySchema } from '@/core/product-catalog/category/infra/database/typeorm/schemas/category.schema';
import { PaginationParams } from '@/shared/application/outputs/pagination';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class CategoryTypeOrmQuery implements CategoryQuery {
  constructor(
    @InjectRepository(CategorySchema)
    private readonly categoryRepository: Repository<CategorySchema>,
    @InjectRepository(CategoryProductsSchema)
    private readonly categoryProductsRepository: Repository<CategoryProductsSchema>,
  ) {}

  async findCategoriesByEstablishmentIdPaginated(
    establishmentId: Id,
    pagination: PaginationParams,
  ): Promise<FindCategoriesPaginated> {
    const queryBuilder = this.categoryRepository
      .createQueryBuilder('c')
      .select(['c.id', 'c.name', 'c.position'])
      .where('c.establishmentId = :establishmentId', {
        establishmentId: establishmentId.value,
      });

    const categories = await paginate(queryBuilder, pagination, {
      name: 'c.name',
      position: 'c.position',
      createdAt: 'c.createdAt',
    });

    return categories;
  }

  async findProductsByEstablishmentIdAndCategoryId(
    establishmentId: Id,
    categoryId: Id,
  ): Promise<[FindCategoryProducts[], number]> {
    const [productsPaginated, total] = await this.categoryProductsRepository
      .createQueryBuilder('cp')
      .select([
        'p.id',
        'p.name',
        'p.description',
        'p.price',
        'p.active',
        'p.promotionType',
        'p.promotionValue',
        'p.promotionShowOriginal',
        'p.promotionActive',
        'cp.position',
        'c.id',
        'c.name',
      ])
      .leftJoinAndSelect('cp.product', 'p')
      .leftJoinAndSelect('cp.category', 'c')
      .leftJoinAndMapOne(
        'p.mainImage',
        'p.images',
        'img',
        `img.position = (
          SELECT MIN(img2.position)
          FROM product_images img2
          WHERE img2.product_id = p.id
        )`,
      )
      .loadRelationCountAndMap('p.imagesQuantity', 'p.images')
      .where('p.establishmentId = :establishmentId', {
        establishmentId: establishmentId.value,
      })
      .andWhere('c.id = :categoryId', { categoryId: categoryId.value })
      .orderBy('cp.position', 'ASC')
      .getManyAndCount();

    return [
      productsPaginated.map(({ product, ...categoryProducts }) => ({
        ...product,
        potision: categoryProducts.position,
        mainImagePath: product?.mainImage?.imagePath,
      })) as FindCategoryProducts[],
      total,
    ];
  }

  async findPublicByEstablishmentId(
    establishmentId: Id,
  ): Promise<FindPublicCategory[]> {
    return await this.categoryRepository
      .createQueryBuilder('c')
      .select(['c.id', 'c.name'])
      .where('c.establishmentId = :establishmentId', {
        establishmentId: establishmentId.value,
      })
      .orderBy('c.position', 'ASC')
      .addOrderBy('c.name', 'ASC')
      .getMany();
  }
}
