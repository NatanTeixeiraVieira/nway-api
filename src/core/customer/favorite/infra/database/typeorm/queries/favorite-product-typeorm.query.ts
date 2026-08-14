import {
  FavoriteProductQuery,
  FavoriteProductView,
} from '@/core/customer/favorite/application/queries/favorite-product.query';
import { ProductSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class FavoriteProductTypeOrmQuery implements FavoriteProductQuery {
  constructor(
    @InjectRepository(ProductSchema)
    private readonly productRepository: Repository<ProductSchema>,
  ) {}

  async findById(productId: Id): Promise<FavoriteProductView | null> {
    const product = await this.productRepository.findOne({
      select: { id: true, active: true },
      where: { id: productId.value },
    });

    if (!product) return null;

    return {
      id: product.id,
      active: product.active,
    };
  }
}
