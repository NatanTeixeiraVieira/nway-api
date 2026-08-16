import { EstablishmentSuspension } from '@/core/super-admin/establishment/domain/entities/establishment-suspension.aggregate';
import { EstablishmentSuspensionSchema } from '@/core/super-admin/establishment/infra/database/typeorm/schemas/establishment-suspension.schema';
import { Id } from '@/shared/domain/vos/id.vo';

export class EstablishmentSuspensionTypeOrmRepositoryMapper {
  static toEntity(
    schema: EstablishmentSuspensionSchema,
  ): EstablishmentSuspension {
    return new EstablishmentSuspension({
      id: schema.id,
      establishmentId: Id.ensure(schema.establishmentId),
      eventType: schema.eventType,
      suspendedAt: schema.suspendedAt,
      expiresAt: schema.expiresAt,
      suspensionReason: schema.suspensionReason,
      reactivatedAt: schema.reactivatedAt,
      reactivationReason: schema.reactivationReason,
      autoExpired: schema.autoExpired,
      audit: {
        createdAt: schema.createdAt!,
      },
    });
  }

  static toSchema(
    aggregate: EstablishmentSuspension,
  ): EstablishmentSuspensionSchema {
    return new EstablishmentSuspensionSchema({
      id: aggregate.id.value,
      establishmentId: aggregate.establishmentId.value,
      eventType: aggregate.eventType,
      suspendedAt: aggregate.suspendedAt,
      expiresAt: aggregate.expiresAt,
      suspensionReason: aggregate.suspensionReason,
      reactivatedAt: aggregate.reactivatedAt,
      reactivationReason: aggregate.reactivationReason,
      autoExpired: aggregate.autoExpired,
      createdAt: aggregate.audit!.createdAt,
    });
  }
}
