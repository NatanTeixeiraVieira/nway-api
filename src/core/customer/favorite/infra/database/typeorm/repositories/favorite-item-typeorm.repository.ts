import { FavoriteItem } from '@/core/customer/favorite/domain/entities/favorite-item.aggregate';
import { FavoriteItemRepository } from '@/core/customer/favorite/domain/repositories/favorite-item.repository';
import { FavoriteItemTypeOrmRepositoryMapper } from '@/core/customer/favorite/infra/database/typeorm/repositories/favorite-item-typeorm-repository.mapper';
import { CustomerFavoriteItemSchema } from '@/core/customer/favorite/infra/database/typeorm/schemas/customer-favorite-item.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class FavoriteItemTypeOrmRepository implements FavoriteItemRepository {
  constructor(
    @InjectRepository(CustomerFavoriteItemSchema)
    private readonly favoriteItemRepository: Repository<CustomerFavoriteItemSchema>,
  ) {}

  async findByCustomerIdAndProductId(
    customerId: Id,
    productId: Id,
  ): Promise<FavoriteItem | null> {
    const schema = await this.favoriteItemRepository.findOne({
      where: { customerId: customerId.value, productId: productId.value },
    });

    if (!schema) return null;

    return FavoriteItemTypeOrmRepositoryMapper.toEntity(schema);
  }

  async create(aggregate: FavoriteItem): Promise<void> {
    const schema = FavoriteItemTypeOrmRepositoryMapper.toSchema(aggregate);

    await this.favoriteItemRepository.save(schema);
  }

  async delete(aggregate: FavoriteItem): Promise<void> {
    await this.favoriteItemRepository.delete({ id: aggregate.id.value });
  }
}
