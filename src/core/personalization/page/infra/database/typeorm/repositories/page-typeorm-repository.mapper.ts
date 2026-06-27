import { Page } from '@/core/personalization/page/domain/entities/page.aggregate';
import { PageSchema } from '@/core/personalization/page/infra/database/typeorm/schemas/page.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { CollaboratorRefSchema } from '@/shared/infra/database/typeorm/schemas/collaborator-ref.schema';

export class PageTypeOrmRepositoryMapper {
  static toEntity(schema: PageSchema): Page {
    return new Page({
      id: schema.id,
      contentId: Id.ensure(schema.contentId),
      establishmentId: Id.ensure(schema.establishmentId),
      isActive: schema.isActive,
      menuLabel: schema.menuLabel,
      menuPosition: schema.menuPosition,
      templateCode: schema.templateCode,
      title: schema.title,
      audit: {
        createdAt: schema.createdAt,
        updatedAt: schema.updatedAt,
        deletedAt: schema.deletedAt,
        createdBy: Id.ensure(schema.createdBy.id),
        updatedBy: Id.ensure(schema.updatedBy.id),
        deletedBy: schema.deletedBy?.id ? Id.ensure(schema.deletedBy.id) : null,
      },
    });
  }

  static toEntityList(schemas: PageSchema[]): Page[] {
    return schemas.map((schema) => this.toEntity(schema));
  }

  static toSchema(aggregate: Page): PageSchema {
    return new PageSchema({
      id: aggregate.id.value,
      contentId: aggregate.contentId.value,
      establishmentId: aggregate.establishmentId.value,
      isActive: aggregate.isActive,
      menuLabel: aggregate.menuLabel,
      menuPosition: aggregate.menuPosition!, // Only is null when it's deleted
      templateCode: aggregate.templateCode,
      title: aggregate.title,
      createdBy: CollaboratorRefSchema.from({
        id: aggregate.audit!.createdBy.value,
      }),
      updatedBy: CollaboratorRefSchema.from({
        id: aggregate.audit!.updatedBy.value,
      }),
      deletedBy: aggregate.audit?.deletedBy
        ? CollaboratorRefSchema.from({
            id: aggregate.audit.deletedBy.value,
          })
        : null,
      createdAt: aggregate.audit!.createdAt,
      updatedAt: aggregate.audit!.updatedAt,
      deletedAt: aggregate.audit!.deletedAt,
    });
  }
}
