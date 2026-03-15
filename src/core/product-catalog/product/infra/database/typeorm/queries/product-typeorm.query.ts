import { paginate } from '@/core/product-catalog/category/infra/database/typeorm/helpers/pagination';
import {
  FindProductsPaginated,
  ProductQuery,
} from '@/core/product-catalog/product/application/queries/product.query';
import { ProductSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product.schema';
import { PaginationParams } from '@/shared/application/outputs/pagination';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class ProductTypeOrmQuery implements ProductQuery {
  constructor(
    @InjectRepository(ProductSchema)
    private readonly productRepository: Repository<ProductSchema>,
  ) {}

  async findProductsByEstablishmentPaginated(
    establishmentId: Id,
    pagination: PaginationParams,
  ): Promise<FindProductsPaginated> {
    const queryBuilder = this.productRepository
      .createQueryBuilder('p')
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
        'c.id',
        'c.name',
      ])
      .leftJoinAndSelect('p.categoryProducts', 'cp')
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
      });

    const gvdfgd = await paginate(queryBuilder, pagination);

    return {
      ...gvdfgd,
      items: gvdfgd.items.map(({ mainImage, categoryProducts, ...rest }) => ({
        ...rest,
        categories: categoryProducts?.map(({ category }) => ({
          id: category.id,
          name: category.name,
        })),
        mainImagePath: mainImage?.imagePath,
      })),
    } as FindProductsPaginated;
  }
}
