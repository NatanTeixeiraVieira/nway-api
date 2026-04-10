import {
  Role,
  RoleAdminName,
} from '@/core/establishment/role/domain/entities/role.aggregate';
import { Id } from '@/shared/domain/vos/id.vo';
import { faker } from '@faker-js/faker';

export function RoleDataBuilder(
  props?: Partial<Omit<Role, 'id'> & { id: string }>,
): Role {
  const establishmentId = Id.ensure();

  return new Role({
    establishmentId,
    name: props?.name ?? faker.word.noun().slice(0, 100),
    description: props?.description ?? faker.lorem.sentence().slice(0, 255),
    audit: {
      createdAt: props?.audit?.createdAt ?? faker.date.past(),
      updatedAt: props?.audit?.updatedAt ?? faker.date.recent(),
      deletedAt: props?.audit?.deletedAt ?? null,
      createdBy: props?.audit?.createdBy ?? Id.ensure(),
      updatedBy: props?.audit?.updatedBy ?? Id.ensure(),
      deletedBy: props?.audit?.deletedBy ?? null,
    },
    functionalities: [Id.ensure(), Id.ensure()],
    ...props,
  });
}

export function AdminRoleDataBuilder(
  props?: Partial<Omit<Role, 'id'> & { id: string }>,
): Role {
  return new Role({
    establishmentId: null,
    name: RoleAdminName,
    description: props?.description ?? faker.lorem.sentence().slice(0, 255),
    audit: {
      createdAt: props?.audit?.createdAt ?? faker.date.past(),
      updatedAt: props?.audit?.updatedAt ?? faker.date.recent(),
      deletedAt: props?.audit?.deletedAt ?? null,
      createdBy: props?.audit?.createdBy ?? null,
      updatedBy: props?.audit?.updatedBy ?? null,
      deletedBy: props?.audit?.deletedBy ?? null,
    },
    functionalities: [Id.ensure(), Id.ensure(), Id.ensure()],
    ...props,
  });
}
