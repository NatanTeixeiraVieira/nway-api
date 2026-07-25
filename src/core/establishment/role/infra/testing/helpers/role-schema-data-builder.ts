import { CollaboratorSchema } from '@/core/establishment/collaborator/infra/database/typeorm/schemas/collaborator.schema';
import { EstablishmentSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment.schema';
import { RoleSchema } from '@/core/establishment/role/infra/database/typeorm/schemas/role.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { faker } from '@faker-js/faker';

export function RoleSchemaDataBuilder(props?: Partial<RoleSchema>): RoleSchema {
  const establishmentId = Id.ensure().value;
  const createdById = Id.ensure().value;
  const updatedById = Id.ensure().value;

  return new RoleSchema({
    id: Id.ensure().value,
    name: props?.name ?? faker.word.noun().slice(0, 100),
    description: props?.description ?? faker.lorem.sentence().slice(0, 255),
    establishment: EstablishmentSchema.from({ id: establishmentId }),
    createdAt: faker.date.past(),
    updatedAt: faker.date.recent(),
    deletedAt: null,
    createdBy: { id: createdById } as CollaboratorSchema,
    updatedBy: { id: updatedById } as CollaboratorSchema,
    deletedBy: null,
    collaborator: [],
    ...props,
  });
}
