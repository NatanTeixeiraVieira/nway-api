import { CategoryProducts } from '@/core/product-catalog/category/domain/entities/category-products.entity';
import { Category } from '@/core/product-catalog/category/domain/entities/category.aggregate';
import { CategoryProductsSchema } from '@/core/product-catalog/category/infra/database/typeorm/schemas/category-products.schema';
import { CategorySchema } from '@/core/product-catalog/category/infra/database/typeorm/schemas/category.schema';
import { ProductSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { CollaboratorRefSchema } from '@/shared/infra/database/typeorm/schemas/collaborator-ref.schema';

export class CategoryTypeOrmRepositoryMapper {
  static toEntity(schema: CategorySchema): Category {
    return new Category({
      id: schema.id,
      name: schema.name,
      position: schema.position,
      establishmentId: Id.ensure(schema.establishmentId),
      audit: {
        createdAt: schema.createdAt,
        updatedAt: schema.updatedAt,
        deletedAt: schema.deletedAt,
        createdBy: schema.createdBy?.id ? Id.ensure(schema.createdBy.id) : null,
        updatedBy: schema.updatedBy?.id ? Id.ensure(schema.updatedBy.id) : null,
        deletedBy: schema.deletedBy?.id ? Id.ensure(schema.deletedBy.id) : null,
      },
      products: schema.categoryProducts.map((cp) => {
        return new CategoryProducts({
          id: cp.id,
          position: cp.position,
          productId: Id.ensure(cp.product.id),
        });
      }),
    });
  }

  static toEntityList(schemas: CategorySchema[]): Category[] {
    return schemas.map((schema) => this.toEntity(schema));
  }

  static toSchema(aggregate: Category): CategorySchema {
    return new CategorySchema({
      id: aggregate.id.value,
      categoryProducts: aggregate.products.map(
        (product) =>
          new CategoryProductsSchema({
            id: product.id.value,
            position: product.position,
            category: CategorySchema.from({ id: aggregate.id.value }),
            product: ProductSchema.from({ id: product.productId.value }),
            createdAt: aggregate.audit!.createdAt,
            createdBy: aggregate.audit?.createdBy?.value
              ? CollaboratorRefSchema.from({
                  id: aggregate.audit.createdBy.value,
                })
              : null,
          }),
      ),
      name: aggregate.name,
      position: aggregate.position!, // Only is null when it's deleted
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

  static toSchemaList(aggregates: Category[]): CategorySchema[] {
    return aggregates.map((aggregate) => this.toSchema(aggregate));
  }
}
