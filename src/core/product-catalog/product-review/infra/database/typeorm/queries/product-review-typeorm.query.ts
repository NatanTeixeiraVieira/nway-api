import {
  ProductReviewListItem,
  ProductReviewQuery,
  RatingSummary,
  ReviewSortBy,
} from '@/core/product-catalog/product-review/application/queries/product-review.query';
import { ProductReviewSchema } from '@/core/product-catalog/product-review/infra/database/typeorm/schemas/product-review.schema';
import { OrderSchema } from '@/core/order/order/infra/database/typeorm/schemas/order.schema';
import { OrderItemSchema } from '@/core/order/order/infra/database/typeorm/schemas/order-item.schema';
import { OrderListingFilters } from '@/core/order/order/infra/database/typeorm/queries/order-listing-filters';
import { StatusSchema } from '@/core/order/status/infra/database/typeorm/schemas/status.schema';
import { ProductSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product.schema';
import { CustomerSchema } from '@/core/customer/profile/infra/database/typeorm/schemas/customer.schema';
import {
  Pagination,
  PaginationOutputMapper,
  PaginationParams,
} from '@/shared/application/outputs/pagination';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

type RawProductReviewRow = {
  id: string;
  rating: string;
  createdAt: Date;
  customerName: string;
};

export class ProductReviewTypeOrmQuery implements ProductReviewQuery {
  constructor(
    @InjectRepository(ProductReviewSchema)
    private readonly productReviewRepository: Repository<ProductReviewSchema>,
    @InjectRepository(OrderItemSchema)
    private readonly orderItemRepository: Repository<OrderItemSchema>,
  ) {}

  async findByProductPaginated(
    productId: Id,
    sortBy: ReviewSortBy | undefined,
    pagination: PaginationParams,
  ): Promise<Pagination<ProductReviewListItem>> {
    const queryBuilder = this.productReviewRepository
      .createQueryBuilder('pr')
      .leftJoin(CustomerSchema, 'customer', 'customer.id = pr.customerId')
      .select('pr.id', 'id')
      .addSelect('pr.rating', 'rating')
      .addSelect('pr.createdAt', 'createdAt')
      .addSelect('customer.name', 'customerName')
      .where('pr.productId = :productId', { productId: productId.value });

    if (sortBy === 'rating_desc') {
      queryBuilder.orderBy('pr.rating', 'DESC');
    } else if (sortBy === 'rating_asc') {
      queryBuilder.orderBy('pr.rating', 'ASC');
    } else if (sortBy === 'oldest') {
      queryBuilder.orderBy('pr.createdAt', 'ASC');
    } else {
      queryBuilder.orderBy('pr.createdAt', 'DESC');
    }

    const page = Math.max(pagination.page, 1);
    const limit = Math.min(Math.max(pagination.limit, 1), 100);

    const totalItems = await queryBuilder.getCount();

    const rows = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getRawMany<RawProductReviewRow>();

    const items = rows.map((row) => ({
      id: row.id,
      customerName: row.customerName,
      rating: Number(row.rating),
      createdAt: row.createdAt,
    }));

    return PaginationOutputMapper.toOutput(items, {
      totalItems,
      currentPage: page,
      itemCount: items.length,
      itemsPerPage: limit,
      totalPages: Math.ceil(totalItems / limit),
    });
  }

  async findRatingSummaries(
    productIds: Id[],
  ): Promise<Map<string, RatingSummary>> {
    if (!productIds.length) return new Map();

    const rows = await this.productReviewRepository
      .createQueryBuilder('pr')
      .select('pr.productId', 'productId')
      .addSelect('AVG(pr.rating)', 'averageRating')
      .addSelect('COUNT(pr.id)', 'reviewCount')
      .where('pr.productId IN (:...productIds)', {
        productIds: productIds.map((id) => id.value),
      })
      .groupBy('pr.productId')
      .getRawMany<{
        productId: string;
        averageRating: string;
        reviewCount: string;
      }>();

    return new Map(
      rows.map((row) => [
        row.productId,
        {
          averageRating:
            Math.round(Number.parseFloat(row.averageRating) * 10) / 10,
          reviewCount: Number.parseInt(row.reviewCount, 10),
        },
      ]),
    );
  }

  async isEligibleToReview(customerId: Id, productId: Id): Promise<boolean> {
    return this.orderItemRepository
      .createQueryBuilder('oi')
      .innerJoin(OrderSchema, 'o', 'o.id = oi.orderId')
      .innerJoin(StatusSchema, 'status', 'status.id = o.statusId')
      .innerJoin(ProductSchema, 'p', 'p.id = oi.productId')
      .where('oi.productId = :productId', { productId: productId.value })
      .andWhere('o.customerId = :customerId', { customerId: customerId.value })
      .andWhere(OrderListingFilters.isFinalCondition(true, false))
      .andWhere('p.canBeReviewed = true')
      .getExists();
  }
}
