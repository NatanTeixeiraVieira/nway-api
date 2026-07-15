import { DeliveryPrice } from '@/core/order/delivery-price/domain/entities/delivery-price.aggregate';
import { DeliveryPriceRepository } from '@/core/order/delivery-price/domain/repositories/delivery-price.repository';
import { DeliveryPriceTypeOrmRepositoryMapper } from '@/core/order/delivery-price/infra/database/typeorm/repositories/delivery-price-typeorm-repository.mapper';
import { DeliveryPriceSchema } from '@/core/order/delivery-price/infra/database/typeorm/schemas/delivery-price.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsRelations, Repository } from 'typeorm';

export class DeliveryPriceTypeOrmRepository implements DeliveryPriceRepository {
  constructor(
    @InjectRepository(DeliveryPriceSchema)
    private readonly DeliveryPriceRepository: Repository<DeliveryPriceSchema>,
  ) {}

  async findById(id: Id, establishmentId: Id): Promise<DeliveryPrice | null> {
    const DeliveryPriceSchema = await this.DeliveryPriceRepository.findOne({
      where: { id: id.value, establishmentId: establishmentId.value },
      relations: this.getRelations(),
    });

    if (!DeliveryPriceSchema) return null;

    return DeliveryPriceTypeOrmRepositoryMapper.toEntity(DeliveryPriceSchema);
  }

  async existsByNameAndEstablishmentId(
    name: string,
    establishmentId: Id,
    excludeProductId?: Id,
  ): Promise<boolean> {
    const queryBuilder = this.DeliveryPriceRepository.createQueryBuilder('s')
      .where('s.name = :name', { name })
      .andWhere('s.establishmentId = :establishmentId', {
        establishmentId: establishmentId.value,
      });

    if (excludeProductId) {
      queryBuilder.andWhere('s.id != :excludeProductId', {
        excludeProductId: excludeProductId.value,
      });
    }

    return queryBuilder.getExists();
  }

  async existsByRadiusKmAndEstablishmentId(
    radiusKm: number,
    establishmentId: Id,
    excludeId?: Id,
  ): Promise<boolean> {
    const queryBuilder = this.DeliveryPriceRepository.createQueryBuilder('dp')
      .where('dp.radiusKm = :radiusKm', { radiusKm })
      .andWhere('dp.establishmentId = :establishmentId', {
        establishmentId: establishmentId.value,
      });

    if (excludeId) {
      queryBuilder.andWhere('dp.id != :excludeId', {
        excludeId: excludeId.value,
      });
    }

    return queryBuilder.getExists();
  }

  async create(aggregate: DeliveryPrice): Promise<void> {
    const DeliveryPriceSchema =
      DeliveryPriceTypeOrmRepositoryMapper.toSchema(aggregate);

    await this.DeliveryPriceRepository.save(DeliveryPriceSchema);
  }

  async update(aggregate: DeliveryPrice): Promise<void> {
    const DeliveryPriceSchema =
      DeliveryPriceTypeOrmRepositoryMapper.toSchema(aggregate);

    await this.DeliveryPriceRepository.save(DeliveryPriceSchema);
  }

  async delete(aggregate: DeliveryPrice): Promise<void> {
    const DeliveryPriceSchema =
      DeliveryPriceTypeOrmRepositoryMapper.toSchema(aggregate);

    await this.DeliveryPriceRepository.update(
      { id: DeliveryPriceSchema.id },
      { deletedBy: DeliveryPriceSchema.deletedBy },
    );

    await this.DeliveryPriceRepository.softRemove(DeliveryPriceSchema);
  }

  private getRelations(): FindOptionsRelations<DeliveryPriceSchema> {
    return {
      createdBy: true,
      updatedBy: true,
      deletedBy: true,
    };
  }
}
