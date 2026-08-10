import {
  CartProductQuery,
  CartProductView,
} from '@/core/customer/cart/application/queries/cart-product.query';
import { ProductSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class CartProductTypeOrmQuery implements CartProductQuery {
  constructor(
    @InjectRepository(ProductSchema)
    private readonly productRepository: Repository<ProductSchema>,
  ) {}

  async findById(productId: Id): Promise<CartProductView | null> {
    const product = await this.productRepository.findOne({
      select: { id: true, establishmentId: true, active: true },
      where: { id: productId.value },
    });

    if (!product) return null;

    return {
      id: product.id,
      establishmentId: product.establishmentId,
      active: product.active,
    };
  }
}
