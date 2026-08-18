import { CartItem } from '@/core/customer/cart/domain/entities/cart-item.aggregate';
import { CartItemRepository } from '@/core/customer/cart/domain/repositories/cart-item.repository';
import { CartItemTypeOrmRepositoryMapper } from '@/core/customer/cart/infra/database/typeorm/repositories/cart-item-typeorm-repository.mapper';
import { CustomerCartItemCustomFieldAnswerSchema } from '@/core/customer/cart/infra/database/typeorm/schemas/customer-cart-item-custom-field-answer.schema';
import { CustomerCartItemSchema } from '@/core/customer/cart/infra/database/typeorm/schemas/customer-cart-item.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Not, Repository } from 'typeorm';

export class CartItemTypeOrmRepository implements CartItemRepository {
  constructor(
    @InjectRepository(CustomerCartItemSchema)
    private readonly cartItemRepository: Repository<CustomerCartItemSchema>,
    @InjectRepository(CustomerCartItemCustomFieldAnswerSchema)
    private readonly cartItemAnswerRepository: Repository<CustomerCartItemCustomFieldAnswerSchema>,
  ) {}

  async findById(id: Id): Promise<CartItem | null> {
    const schema = await this.cartItemRepository.findOne({
      relations: { answers: { customField: true, answerOption: true } },
      where: { id: id.value },
    });

    if (!schema) return null;

    return CartItemTypeOrmRepositoryMapper.toEntity(schema);
  }

  async findEmptyAnswersByCustomerIdAndProductId(
    customerId: Id,
    productId: Id,
  ): Promise<CartItem | null> {
    const schemas = await this.cartItemRepository.find({
      relations: { answers: true },
      where: { customerId: customerId.value, productId: productId.value },
    });

    const schema = schemas.find((item) => item.answers.length === 0);

    if (!schema) return null;

    return CartItemTypeOrmRepositoryMapper.toEntity(schema);
  }

  async findByCustomerId(customerId: Id): Promise<CartItem[]> {
    const schemas = await this.cartItemRepository.find({
      relations: { answers: { customField: true, answerOption: true } },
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

    const incomingAnswerIds = aggregate.answers.map(
      (answer) => answer.id.value,
    );

    if (incomingAnswerIds.length) {
      await this.cartItemAnswerRepository.delete({
        cartItem: { id: aggregate.id.value },
        id: Not(In(incomingAnswerIds)),
      });
    } else {
      await this.cartItemAnswerRepository.delete({
        cartItem: { id: aggregate.id.value },
      });
    }

    await this.cartItemRepository.save(schema);
  }

  async delete(aggregate: CartItem): Promise<void> {
    await this.cartItemRepository.delete({ id: aggregate.id.value });
  }
}
