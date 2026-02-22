import { CategorySchema } from '@/core/product/category/infra/database/typeorm/schemas/category.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { CollaboratorRefSchema } from '@/shared/infra/database/typeorm/schemas/collaborator-ref.schema';
import { faker } from '@faker-js/faker';

export function CategorySchemaDataBuilder(
  props?: Partial<CategorySchema>,
): CategorySchema {
  const establishmentId = new Id().value;
  const createdById = new Id().value;
  const updatedById = new Id().value;

  return new CategorySchema({
    id: new Id().value,
    name: props?.name ?? faker.commerce.department().slice(0, 150),
    position: props?.position ?? faker.number.int({ min: 1, max: 100 }),
    establishmentId: props?.establishmentId ?? establishmentId,
    createdAt: faker.date.past(),
    updatedAt: faker.date.recent(),
    deletedAt: null,
    createdBy: { id: createdById } as CollaboratorRefSchema,
    updatedBy: { id: updatedById } as CollaboratorRefSchema,
    deletedBy: null,
    ...props,
  });
}
