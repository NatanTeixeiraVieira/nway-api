import { ProductReview } from '@/core/product-catalog/product-review/domain/entities/product-review.aggregate';
import { ProductReviewRepository } from '@/core/product-catalog/product-review/domain/repositories/product-review.repository';
import { ProductReviewTypeOrmRepositoryMapper } from '@/core/product-catalog/product-review/infra/database/typeorm/repositories/product-review-typeorm-repository.mapper';
import { ProductReviewSchema } from '@/core/product-catalog/product-review/infra/database/typeorm/schemas/product-review.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class ProductReviewTypeOrmRepository implements ProductReviewRepository {
  constructor(
    @InjectRepository(ProductReviewSchema)
    private readonly productReviewRepository: Repository<ProductReviewSchema>,
  ) {}

  async findById(id: Id, customerId: Id): Promise<ProductReview | null> {
    const schema = await this.productReviewRepository.findOne({
      where: { id: id.value, customerId: customerId.value },
    });

    if (!schema) return null;

    return ProductReviewTypeOrmRepositoryMapper.toEntity(schema);
  }

  async findByCustomerAndProduct(
    customerId: Id,
    productId: Id,
  ): Promise<ProductReview | null> {
    const schema = await this.productReviewRepository.findOne({
      where: { customerId: customerId.value, productId: productId.value },
    });

    if (!schema) return null;

    return ProductReviewTypeOrmRepositoryMapper.toEntity(schema);
  }

  async create(aggregate: ProductReview): Promise<void> {
    const schema = ProductReviewTypeOrmRepositoryMapper.toSchema(aggregate);

    await this.productReviewRepository.save(schema);
  }

  async update(aggregate: ProductReview): Promise<void> {
    const schema = ProductReviewTypeOrmRepositoryMapper.toSchema(aggregate);

    await this.productReviewRepository.save(schema);
  }

  async delete(aggregate: ProductReview): Promise<void> {
    const schema = ProductReviewTypeOrmRepositoryMapper.toSchema(aggregate);

    await this.productReviewRepository.softRemove(schema);
  }
}
