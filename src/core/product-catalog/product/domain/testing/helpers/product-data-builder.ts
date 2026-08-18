import { Product } from '@/core/product-catalog/product/domain/entities/product.aggregate';
import { Id } from '@/shared/domain/vos/id.vo';
import { faker } from '@faker-js/faker';

export function ProductDataBuilder(props?: Partial<Product>): Product {
  return new Product({
    establishmentId: props?.establishmentId ?? new Id(),
    name: props?.name ?? faker.commerce.productName(),
    price: props?.price ?? Number(faker.commerce.price({ min: 1, max: 200 })),
    description: props?.description ?? faker.commerce.productDescription(),
    active: props?.active ?? faker.datatype.boolean(),
    canBeReviewed: props?.canBeReviewed ?? faker.datatype.boolean(),
    images: props?.images ?? [],
    customFields: props?.customFields ?? [],
    promotion: props?.promotion ?? null,
    audit: {
      createdAt: props?.audit?.createdAt ?? faker.date.past(),
      updatedAt: props?.audit?.updatedAt ?? faker.date.recent(),
      createdBy: props?.audit?.createdBy ?? Id.ensure(),
      updatedBy: props?.audit?.updatedBy ?? Id.ensure(),
    },
  });
}
