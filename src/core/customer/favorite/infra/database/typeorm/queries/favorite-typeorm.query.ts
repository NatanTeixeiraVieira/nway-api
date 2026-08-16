import {
  FavoriteProductListItem,
  FavoriteQuery,
} from '@/core/customer/favorite/application/queries/favorite.query';
import { CustomerFavoriteItemSchema } from '@/core/customer/favorite/infra/database/typeorm/schemas/customer-favorite-item.schema';
import { EstablishmentSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment.schema';
import { ProductSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product.schema';
import {
  Pagination,
  PaginationOutputMapper,
  PaginationParams,
} from '@/shared/application/outputs/pagination';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

type RawFavoriteRow = {
  productId: string;
  favoritedAt: Date;
  establishmentSlug: string;
};

export class FavoriteTypeOrmQuery implements FavoriteQuery {
  constructor(
    @InjectRepository(CustomerFavoriteItemSchema)
    private readonly favoriteItemRepository: Repository<CustomerFavoriteItemSchema>,
    @InjectRepository(ProductSchema)
    private readonly productRepository: Repository<ProductSchema>,
  ) {}

  async findFavoritedProductIds(
    customerId: Id,
    productIds: Id[],
  ): Promise<Set<string>> {
    if (!productIds.length) return new Set();

    const rows = await this.favoriteItemRepository
      .createQueryBuilder('fi')
      .select('fi.productId', 'productId')
      .where('fi.customerId = :customerId', { customerId: customerId.value })
      .andWhere('fi.productId IN (:...productIds)', {
        productIds: productIds.map((id) => id.value),
      })
      .getRawMany<{ productId: string }>();

    return new Set(rows.map((row) => row.productId));
  }

  async countByCustomerId(customerId: Id): Promise<number> {
    return this.favoriteItemRepository.count({
      where: { customerId: customerId.value },
    });
  }

  async findFavoritesPaginated(
    customerId: Id,
    pagination: PaginationParams,
  ): Promise<Pagination<FavoriteProductListItem>> {
    const page = Math.max(pagination.page, 1);
    const limit = Math.min(Math.max(pagination.limit, 1), 100);

    const favoritesQueryBuilder = this.favoriteItemRepository
      .createQueryBuilder('fi')
      .innerJoin(ProductSchema, 'p', 'p.id = fi.productId')
      .innerJoin(EstablishmentSchema, 'e', 'e.id = p.establishmentId')
      .select('fi.productId', 'productId')
      .addSelect('fi.createdAt', 'favoritedAt')
      .addSelect('e.slug', 'establishmentSlug')
      .where('fi.customerId = :customerId', { customerId: customerId.value })
      .andWhere('p.active = :active', { active: true })
      .orderBy('fi.createdAt', 'DESC');

    const totalItems = await favoritesQueryBuilder.getCount();

    const favoriteRows = await favoritesQueryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getRawMany<RawFavoriteRow>();

    const meta = {
      totalItems,
      currentPage: page,
      itemsPerPage: limit,
      totalPages: Math.ceil(totalItems / limit),
    };

    if (!favoriteRows.length) {
      return PaginationOutputMapper.toOutput([], { ...meta, itemCount: 0 });
    }

    const productIds = favoriteRows.map((row) => row.productId);

    const products = await this.productRepository
      .createQueryBuilder('p')
      .select([
        'p.id',
        'p.name',
        'p.description',
        'p.price',
        'p.promotionType',
        'p.promotionValue',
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
      .where('p.id IN (:...productIds)', { productIds })
      .getMany();

    const productsById = new Map(
      products.map((product) => [product.id, product]),
    );

    const items = favoriteRows
      .map((row) => {
        const product = productsById.get(row.productId);

        if (!product) return null;

        return {
          id: product.id,
          name: product.name,
          description: product.description,
          price: product.price,
          promotionType: product.promotionType,
          promotionValue: product.promotionValue,
          promotionActive: product.promotionActive,
          promotionStartAt: product.promotionStartAt,
          promotionEndAt: product.promotionEndAt,
          mainImagePath: product.mainImage?.imagePath,
          canBeReviewed: product.canBeReviewed,
          categories:
            product.categoryProducts?.map(({ category }) => ({
              id: category.id,
              name: category.name,
            })) ?? [],
          establishmentSlug: row.establishmentSlug,
        };
      })
      .filter((item): item is FavoriteProductListItem => item != null);

    return PaginationOutputMapper.toOutput(items, {
      ...meta,
      itemCount: items.length,
    });
  }
}
