import { CartItem } from '@/core/customer/cart/domain/entities/cart-item.aggregate';
import { CartItemRepository } from '@/core/customer/cart/domain/repositories/cart-item.repository';
import { CartItemTypeOrmRepositoryMapper } from '@/core/customer/cart/infra/database/typeorm/repositories/cart-item-typeorm-repository.mapper';
import { CustomerCartItemSchema } from '@/core/customer/cart/infra/database/typeorm/schemas/customer-cart-item.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class CartItemTypeOrmRepository implements CartItemRepository {
  constructor(
    @InjectRepository(CustomerCartItemSchema)
    private readonly cartItemRepository: Repository<CustomerCartItemSchema>,
  ) {}

  async findByCustomerIdAndProductId(
    customerId: Id,
    productId: Id,
  ): Promise<CartItem | null> {
    const schema = await this.cartItemRepository.findOne({
      where: { customerId: customerId.value, productId: productId.value },
    });

    if (!schema) return null;

    return CartItemTypeOrmRepositoryMapper.toEntity(schema);
  }

  async findByCustomerId(customerId: Id): Promise<CartItem[]> {
    const schemas = await this.cartItemRepository.find({
      where: { customerId: customerId.value },
    });

    return CartItemTypeOrmRepositoryMapper.toEntityList(schemas);
  }

  async deleteAllByCustomerId(customerId: Id): Promise<void> {
    await this.cartItemRepository.delete({ customerId: customerId.value });
  }

  async create(aggregate: CartItem): Promise<void> {
    const schema = CartItemTypeOrmRepositoryMapper.toSchema(aggregate);

    await this.cartItemRepository.save(schema);
  }

  async update(aggregate: CartItem): Promise<void> {
    const schema = CartItemTypeOrmRepositoryMapper.toSchema(aggregate);

    await this.cartItemRepository.save(schema);
  }

  async delete(aggregate: CartItem): Promise<void> {
    await this.cartItemRepository.delete({ id: aggregate.id.value });
  }
}
