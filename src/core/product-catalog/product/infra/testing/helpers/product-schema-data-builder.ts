import { ProductImagesSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product-images.schema';
import { ProductSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { CollaboratorRefSchema } from '@/shared/infra/database/typeorm/schemas/collaborator-ref.schema';
import { faker } from '@faker-js/faker';

export function ProductSchemaDataBuilder(
  props?: Partial<ProductSchema>,
): ProductSchema {
  const establishmentId = Id.ensure().value;
  const createdById = Id.ensure().value;
  const updatedById = Id.ensure().value;

  return new ProductSchema({
    id: Id.ensure().value,
    name: props?.name ?? faker.commerce.productName(),
    description: props?.description ?? faker.commerce.productDescription(),
    establishmentId: props?.establishmentId ?? establishmentId,
    price: props?.price ?? Number(faker.commerce.price({ min: 1, max: 200 })),
    active: props?.active ?? faker.datatype.boolean(),
    promotionType: props?.promotionType ?? ('percent' as const),
    promotionValue: props?.promotionValue ?? 10,
    promotionShowOriginal: props?.promotionShowOriginal ?? true,
    promotionActive: props?.promotionActive ?? true,
    promotionStartAt: props?.promotionStartAt ?? faker.date.past(),
    promotionEndAt: props?.promotionEndAt ?? faker.date.future(),
    canBeReviewed: props?.canBeReviewed ?? faker.datatype.boolean(),
    createdAt: props?.createdAt ?? faker.date.past(),
    updatedAt: props?.updatedAt ?? faker.date.recent(),
    createdBy:
      props?.createdBy ?? ({ id: createdById } as CollaboratorRefSchema),
    updatedBy:
      props?.updatedBy ?? ({ id: updatedById } as CollaboratorRefSchema),
    images: props?.images ?? [
      new ProductImagesSchema({
        id: Id.ensure().value,
        imagePath: faker.image.url(),
        position: 1,
        createdAt: faker.date.past(),
        updatedAt: faker.date.recent(),
        deletedAt: null,
        createdBy: { id: createdById } as CollaboratorRefSchema,
        updatedBy: { id: updatedById } as CollaboratorRefSchema,
        deletedBy: null,
        product: {} as any, // mock
      }),
    ],
    ...props,
  });
}
