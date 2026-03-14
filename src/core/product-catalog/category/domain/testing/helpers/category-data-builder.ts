import { CategoryProducts } from '@/core/product-catalog/category/domain/entities/category-products.entity';
import { Category } from '@/core/product-catalog/category/domain/entities/category.aggregate';
import { Id } from '@/shared/domain/vos/id.vo';
import { faker } from '@faker-js/faker';

export function CategoryDataBuilder(
  props?: Partial<Omit<Category, 'id'> & { id: string }>,
): Category {
  const establishmentId = Id.ensure();

  return new Category({
    establishmentId,
    name: props?.name ?? faker.commerce.department().slice(0, 100),
    position: props?.position ?? faker.number.int({ min: 1, max: 100 }),
    audit: {
      createdAt: props?.audit?.createdAt ?? faker.date.past(),
      updatedAt: props?.audit?.updatedAt ?? faker.date.recent(),
      deletedAt: props?.audit?.deletedAt ?? null,
      createdBy: props?.audit?.createdBy ?? Id.ensure(),
      updatedBy: props?.audit?.updatedBy ?? Id.ensure(),
      deletedBy: props?.audit?.deletedBy ?? null,
    },
    products: props?.products ?? [
      new CategoryProducts({
        position: faker.number.int({ min: 1, max: 100 }),
        productId: Id.ensure(),
        audit: {
          createdAt: new Date(),
          createdBy: Id.ensure(),
        },
      }),
    ],
    ...props,
  });
}
