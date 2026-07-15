import { DeliveryPrice } from '@/core/order/delivery-price/domain/entities/delivery-price.aggregate';
import { DeliveryPriceSchema } from '@/core/order/delivery-price/infra/database/typeorm/schemas/delivery-price.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { CollaboratorRefSchema } from '@/shared/infra/database/typeorm/schemas/collaborator-ref.schema';

export class DeliveryPriceTypeOrmRepositoryMapper {
  static toEntity(schema: DeliveryPriceSchema): DeliveryPrice {
    return new DeliveryPrice({
      id: schema.id,
      price: schema.price,
      radiusKm: schema.radiusKm,
      establishmentId: Id.ensure(schema.establishmentId),
      audit: {
        createdAt: schema.createdAt,
        updatedAt: schema.updatedAt,
        deletedAt: schema.deletedAt,
        createdBy: Id.ensure(schema.createdBy!.id),
        updatedBy: Id.ensure(schema.updatedBy!.id),
        deletedBy: schema.deletedBy?.id ? Id.ensure(schema.deletedBy.id) : null,
      },
    });
  }

  static toSchema(aggregate: DeliveryPrice): DeliveryPriceSchema {
    return new DeliveryPriceSchema({
      id: aggregate.id.value,
      price: aggregate.price,
      radiusKm: aggregate.radiusKm,
      establishmentId: aggregate.establishmentId.value,
      createdAt: aggregate.audit!.createdAt,
      updatedAt: aggregate.audit!.updatedAt,
      deletedAt: aggregate.audit!.deletedAt,
      createdBy: CollaboratorRefSchema.from({
        id: aggregate.audit!.createdBy.value,
      }),
      updatedBy: CollaboratorRefSchema.from({
        id: aggregate.audit!.updatedBy.value,
      }),
      deletedBy: aggregate.audit?.deletedBy?.value
        ? CollaboratorRefSchema.from({ id: aggregate.audit.deletedBy.value })
        : null,
    });
  }
}
