import {
  CartProductCustomFieldView,
  CartProductQuery,
  CartProductView,
} from '@/core/customer/cart/application/queries/cart-product.query';
import { ProductCustomFieldsSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product-custom-fields.schema';
import { ProductSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class CartProductTypeOrmQuery implements CartProductQuery {
  constructor(
    @InjectRepository(ProductSchema)
    private readonly productRepository: Repository<ProductSchema>,
    @InjectRepository(ProductCustomFieldsSchema)
    private readonly productCustomFieldsRepository: Repository<ProductCustomFieldsSchema>,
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

  async findCustomFieldsByProductId(
    productId: Id,
  ): Promise<CartProductCustomFieldView[]> {
    const fields = await this.productCustomFieldsRepository.find({
      relations: { options: true },
      select: {
        id: true,
        fieldType: true,
        options: { id: true },
      },
      where: { product: { id: productId.value } },
    });

    return fields.map((field) => ({
      id: field.id,
      fieldType: field.fieldType,
      options: field.options.map((option) => ({ id: option.id })),
    }));
  }
}
