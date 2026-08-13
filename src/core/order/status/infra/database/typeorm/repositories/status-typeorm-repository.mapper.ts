import { Color } from '@/core/establishment/company/domain/vos/color.vo';
import { Status } from '@/core/order/status/domain/entities/status.aggregate';
import { StatusSchema } from '@/core/order/status/infra/database/typeorm/schemas/status.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { CollaboratorRefSchema } from '@/shared/infra/database/typeorm/schemas/collaborator-ref.schema';

export class StatusTypeOrmRepositoryMapper {
  static toEntity(schema: StatusSchema): Status {
    return new Status({
      id: schema.id,
      name: schema.name,
      description: schema.description,
      color: Color.ensure(schema.color),
      allowCancellation: schema.allowCancellation,
      isSystem: schema.isSystem,
      isFinal: schema.isFinal,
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

  static toEntityList(schemas: StatusSchema[]): Status[] {
    return schemas.map((schema) => this.toEntity(schema));
  }

  static toSchema(aggregate: Status): StatusSchema {
    return new StatusSchema({
      id: aggregate.id.value,
      name: aggregate.name,
      description: aggregate.description,
      color: aggregate.color.value,
      allowCancellation: aggregate.allowCancellation,
      isSystem: aggregate.isSystem,
      isFinal: aggregate.isFinal,
      establishmentId: aggregate.establishmentId.value,
      createdAt: aggregate.audit!.createdAt,
      updatedAt: aggregate.audit!.updatedAt,
      deletedAt: aggregate.audit!.deletedAt,
      createdBy: aggregate.audit?.createdBy?.value
        ? CollaboratorRefSchema.from({ id: aggregate.audit.createdBy.value })
        : null,
      updatedBy: aggregate.audit?.updatedBy?.value
        ? CollaboratorRefSchema.from({ id: aggregate.audit.updatedBy.value })
        : null,
      deletedBy: aggregate.audit?.deletedBy?.value
        ? CollaboratorRefSchema.from({ id: aggregate.audit.deletedBy.value })
        : null,
    });
  }

  static toSchemaList(aggregates: Status[]): StatusSchema[] {
    return aggregates.map((aggregate) => this.toSchema(aggregate));
  }
}
