import { paginate } from '@/core/product-catalog/category/infra/database/typeorm/helpers/pagination';
import {
  FindProductById,
  FindProductImageByIds,
  FindProductsPaginated,
  ProductQuery,
} from '@/core/product-catalog/product/application/queries/product.query';
import { ProductImagesSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product-images.schema';
import { ProductSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product.schema';
import { PaginationParams } from '@/shared/application/outputs/pagination';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

export class ProductTypeOrmQuery implements ProductQuery {
  constructor(
    @InjectRepository(ProductSchema)
    private readonly productRepository: Repository<ProductSchema>,
    @InjectRepository(ProductImagesSchema)
    private readonly productImagesRepository: Repository<ProductImagesSchema>,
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

    const productsPaginated = await paginate(queryBuilder, pagination);

    return {
      ...productsPaginated,
      items: productsPaginated.items.map(
        ({ mainImage, categoryProducts, ...rest }) => ({
          ...rest,
          categories: categoryProducts?.map(({ category }) => ({
            id: category.id,
            name: category.name,
          })),
          mainImagePath: mainImage?.imagePath,
        }),
      ),
    } as FindProductsPaginated;
  }

  async findProductByEstablishmentAndId(
    establishmentId: Id,
    id: Id,
  ): Promise<FindProductById | null> {
    const product = await this.productRepository.findOne({
      relations: {
        images: true,
        categoryProducts: {
          category: true,
        },
      },
      select: {
        id: true,
        name: true,
        description: true,
        price: true,
        promotionType: true,
        promotionValue: true,
        promotionShowOriginal: true,
        promotionActive: true,
        promotionStartAt: true,
        promotionEndAt: true,
        active: true,
        canBeReviewed: true,
        images: {
          id: true,
          imagePath: true,
          position: true,
        },
        categoryProducts: {
          id: true,
          category: {
            id: true,
            name: true,
          },
        },
      },
      where: {
        establishmentId: establishmentId.value,
        id: id.value,
        active: true,
      },
    });

    if (!product) return null;

    return {
      ...product,
      categories:
        product.categoryProducts?.map(({ category }) => ({
          id: category.id,
          name: category.name,
        })) ?? [],
    };
  }

  async findProductImageByIds(
    establishmentId: Id,
    ids: Id[],
  ): Promise<FindProductImageByIds | null> {
    const productImages = await this.productImagesRepository.find({
      select: {
        id: true,
        imagePath: true,
        position: true,
      },
      where: {
        product: { establishmentId: establishmentId.value },
        id: In(ids.map((id) => id.value)),
      },
    });

    return productImages;
  }
}
