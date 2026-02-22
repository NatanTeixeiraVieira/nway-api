import { Category } from '@/core/product/category/domain/entities/category.aggregate';
import { Id } from '@/shared/domain/vos/id.vo';
import { faker } from '@faker-js/faker';

export function CategoryDataBuilder(
  props?: Partial<Omit<Category, 'id'> & { id: string }>,
): Category {
  const establishmentId = new Id();

  return new Category({
    establishmentId,
    name: props?.name ?? faker.commerce.department().slice(0, 100),
    position: props?.position ?? faker.number.int({ min: 1, max: 100 }),
    audit: {
      createdAt: props?.audit?.createdAt ?? faker.date.past(),
      updatedAt: props?.audit?.updatedAt ?? faker.date.recent(),
      deletedAt: props?.audit?.deletedAt ?? null,
      createdBy: props?.audit?.createdBy ?? new Id(),
      updatedBy: props?.audit?.updatedBy ?? new Id(),
      deletedBy: props?.audit?.deletedBy ?? null,
    },
    ...props,
  });
}
