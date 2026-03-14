import { CategoryProductsSchema } from '@/core/product-catalog/category/infra/database/typeorm/schemas/category-products.schema';
import { CategorySchema } from '@/core/product-catalog/category/infra/database/typeorm/schemas/category.schema';
import { ProductSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { CollaboratorRefSchema } from '@/shared/infra/database/typeorm/schemas/collaborator-ref.schema';
import { faker } from '@faker-js/faker';

export function CategorySchemaDataBuilder(
  props?: Partial<CategorySchema>,
): CategorySchema {
  const establishmentId = Id.ensure().value;
  const createdById = Id.ensure().value;
  const updatedById = Id.ensure().value;

  return new CategorySchema({
    id: Id.ensure().value,
    categoryProducts: props?.categoryProducts ?? [
      new CategoryProductsSchema({
        position: faker.number.int({ min: 1, max: 100 }),
        category: CategorySchema.from({ id: Id.ensure().value }),
        product: ProductSchema.from({ id: Id.ensure().value }),
        createdAt: new Date(),
        createdBy: { id: createdById } as CollaboratorRefSchema,
        id: Id.ensure().value,
      }),
    ],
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
