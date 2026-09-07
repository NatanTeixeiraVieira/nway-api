import { paginate } from '@/shared/infra/database/typeorm/helpers/pagination';
import {
  FindPriceRange,
  FindProductById,
  FindProductImageByIds,
  FindProductsByEstablishmentPaginatedFilters,
  FindProductsPaginated,
  FindRelatedProductsOptions,
  ProductQuery,
  SearchPublishedProductsItem,
  SearchPublishedProductsOptions,
} from '@/core/product-catalog/product/application/queries/product.query';
import { ProductImagesSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product-images.schema';
import { ProductSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product.schema';
import {
  Pagination,
  PaginationParams,
} from '@/shared/application/outputs/pagination';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

const EFFECTIVE_PRICE_SQL = `
  CASE
    WHEN p.promotion_active = true
     AND p.promotion_start_at IS NOT NULL
     AND p.promotion_end_at IS NOT NULL
     AND (:now AT TIME ZONE 'UTC')::date
         BETWEEN (p.promotion_start_at AT TIME ZONE 'UTC')::date
             AND (p.promotion_end_at AT TIME ZONE 'UTC')::date
    THEN CASE
      WHEN p.promotion_type = 'percent' THEN p.price * (1 - p.promotion_value / 100)
      ELSE GREATEST(p.price - p.promotion_value, 0)
    END
    ELSE p.price
  END
`;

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
    filters?: FindProductsByEstablishmentPaginatedFilters,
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
        'p.promotionStartAt',
        'p.promotionEndAt',
        'p.createdAt',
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

    if (filters?.search) {
      queryBuilder.andWhere(
        '(p.name ILIKE :search OR p.description ILIKE :search)',
        { search: `%${filters.search}%` },
      );
    }

    if (filters?.categoryId) {
      queryBuilder.andWhere('c.id = :categoryId', {
        categoryId: filters.categoryId,
      });
    }

    if (filters?.active != null) {
      queryBuilder.andWhere('p.active = :active', { active: filters.active });
    }

    const productsPaginated = await paginate(queryBuilder, pagination, {
      name: 'p.name',
      price: 'p.price',
      createdAt: 'p.createdAt',
    });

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
        customFields: {
          options: true,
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
        customFields: {
          id: true,
          label: true,
          fieldType: true,
          required: true,
          displayOrder: true,
          options: {
            id: true,
            label: true,
            displayOrder: true,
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
      customFields: (product.customFields ?? [])
        .map((field) => ({
          ...field,
          options: [...field.options].sort(
            (a, b) => a.displayOrder - b.displayOrder,
          ),
        }))
        .sort((a, b) => a.displayOrder - b.displayOrder),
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

  async searchPublishedProducts(
    establishmentId: Id,
    options: SearchPublishedProductsOptions,
    pagination: PaginationParams,
  ): Promise<Pagination<SearchPublishedProductsItem>> {
    const now = new Date();

    const queryBuilder = this.productRepository
      .createQueryBuilder('p')
      .select([
        'p.id',
        'p.name',
        'p.description',
        'p.price',
        'p.promotionType',
        'p.createdAt',
        'p.promotionValue',
        'p.promotionShowOriginal',
        'p.promotionActive',
        'p.promotionStartAt',
        'p.promotionEndAt',
        'p.canBeReviewed',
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
      .addSelect(EFFECTIVE_PRICE_SQL, 'effectivePrice')
      .where('p.establishmentId = :establishmentId', {
        establishmentId: establishmentId.value,
      })
      .andWhere('p.active = :active', { active: true })
      .setParameter('now', now);

    if (options.search) {
      queryBuilder.andWhere(
        '(p.name ILIKE :search OR p.description ILIKE :search)',
        { search: `%${options.search}%` },
      );
    }

    if (options.categoryId) {
      queryBuilder.andWhere('c.id = :categoryId', {
        categoryId: options.categoryId,
      });
    }

    if (options.minPrice != null) {
      queryBuilder.andWhere(`(${EFFECTIVE_PRICE_SQL}) >= :minPrice`, {
        minPrice: options.minPrice,
      });
    }

    if (options.maxPrice != null) {
      queryBuilder.andWhere(`(${EFFECTIVE_PRICE_SQL}) <= :maxPrice`, {
        maxPrice: options.maxPrice,
      });
    }

    if (options.sortBy === 'price_asc') {
      queryBuilder.orderBy('effectivePrice', 'ASC');
    } else if (options.sortBy === 'price_desc') {
      queryBuilder.orderBy('effectivePrice', 'DESC');
    } else {
      queryBuilder.orderBy('p.createdAt', 'DESC');
    }

    const productsPaginated = await paginate(queryBuilder, pagination);

    return {
      ...productsPaginated,
      items: productsPaginated.items.map(
        ({ mainImage, categoryProducts, ...rest }) => ({
          ...rest,
          categories:
            categoryProducts?.map(({ category }) => ({
              id: category.id,
              name: category.name,
            })) ?? [],
          mainImagePath: mainImage?.imagePath,
        }),
      ),
    } as Pagination<SearchPublishedProductsItem>;
  }

  async findRelatedProducts(
    establishmentId: Id,
    options: FindRelatedProductsOptions,
  ): Promise<SearchPublishedProductsItem[]> {
    if (!options.categoryIds.length) return [];

    const relatedIdsRaw = await this.productRepository
      .createQueryBuilder('p')
      .distinct(true)
      .select('p.id', 'id')
      .addSelect('p.createdAt', 'createdAt')
      .innerJoin('p.categoryProducts', 'cp')
      .innerJoin('cp.category', 'c')
      .where('p.establishmentId = :establishmentId', {
        establishmentId: establishmentId.value,
      })
      .andWhere('p.active = :active', { active: true })
      .andWhere('p.id != :excludeId', {
        excludeId: options.excludeProductId,
      })
      .andWhere('c.id IN (:...categoryIds)', {
        categoryIds: options.categoryIds,
      })
      .orderBy('p.createdAt', 'DESC')
      .limit(options.limit)
      .getRawMany<{ id: string }>();

    const relatedIds = relatedIdsRaw.map((row) => row.id);

    if (!relatedIds.length) return [];

    const items = await this.productRepository
      .createQueryBuilder('p')
      .select([
        'p.id',
        'p.name',
        'p.description',
        'p.price',
        'p.promotionType',
        'p.promotionValue',
        'p.promotionShowOriginal',
        'p.promotionActive',
        'p.promotionStartAt',
        'p.promotionEndAt',
        'p.canBeReviewed',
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
      .where('p.id IN (:...relatedIds)', { relatedIds })
      .getMany();

    const itemsById = new Map(items.map((item) => [item.id, item]));

    return relatedIds
      .map((id) => itemsById.get(id))
      .filter((item): item is (typeof items)[number] => !!item)
      .map(({ mainImage, categoryProducts, ...rest }) => ({
        ...rest,
        categories:
          categoryProducts?.map(({ category }) => ({
            id: category.id,
            name: category.name,
          })) ?? [],
        mainImagePath: mainImage?.imagePath,
      })) as SearchPublishedProductsItem[];
  }

  async findPriceRangeByEstablishmentId(
    establishmentId: Id,
  ): Promise<FindPriceRange | null> {
    const now = new Date();

    const result = await this.productRepository
      .createQueryBuilder('p')
      .select(`MIN(${EFFECTIVE_PRICE_SQL})`, 'min')
      .addSelect(`MAX(${EFFECTIVE_PRICE_SQL})`, 'max')
      .where('p.establishmentId = :establishmentId', {
        establishmentId: establishmentId.value,
      })
      .andWhere('p.active = :active', { active: true })
      .setParameter('now', now)
      .getRawOne<{ min: string | null; max: string | null }>();

    if (!result || result.min == null || result.max == null) return null;

    return {
      min: Number.parseFloat(result.min),
      max: Number.parseFloat(result.max),
    };
  }
}
