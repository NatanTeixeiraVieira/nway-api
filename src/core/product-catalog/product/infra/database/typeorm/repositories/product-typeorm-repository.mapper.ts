import { CustomFieldOption } from '@/core/product-catalog/product/domain/entities/custom-field-option.entity';
import { CustomField } from '@/core/product-catalog/product/domain/entities/custom-field.entity';
import { Product } from '@/core/product-catalog/product/domain/entities/product.aggregate';
import { ProductImage } from '@/core/product-catalog/product/domain/vos/image.vo';
import { Promotion } from '@/core/product-catalog/product/domain/vos/promotion.vo';
import { ProductCustomFieldOptionsSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product-custom-field-options.schema';
import { ProductCustomFieldsSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product-custom-fields.schema';
import { ProductImagesSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product-images.schema';
import { ProductSchema } from '@/core/product-catalog/product/infra/database/typeorm/schemas/product.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { CollaboratorRefSchema } from '@/shared/infra/database/typeorm/schemas/collaborator-ref.schema';

export class ProductTypeOrmRepositoryMapper {
  static toEntity(schema: ProductSchema): Product {
    return new Product({
      id: schema.id,
      name: schema.name,
      active: schema.active,
      canBeReviewed: schema.canBeReviewed,
      description: schema.description,
      price: schema.price,
      promotion:
        schema.promotionType &&
        schema.promotionEndAt &&
        schema.promotionStartAt &&
        schema.promotionValue
          ? new Promotion({
              active: schema.promotionActive,
              endAt: schema.promotionEndAt,
              showOriginal: schema.promotionShowOriginal,
              startAt: schema.promotionStartAt,
              type: schema.promotionType,
              value: schema.promotionValue,
            })
          : null,
      images: schema.images.map(
        (image) =>
          new ProductImage({ path: image.imagePath, position: image.position }),
      ),
      customFields: (schema.customFields ?? [])
        .map(
          (field) =>
            new CustomField({
              id: field.id,
              label: field.label,
              fieldType: field.fieldType,
              required: field.required,
              displayOrder: field.displayOrder,
              options: (field.options ?? [])
                .map(
                  (option) =>
                    new CustomFieldOption({
                      id: option.id,
                      label: option.label,
                      displayOrder: option.displayOrder,
                    }),
                )
                .sort((a, b) => a.displayOrder - b.displayOrder),
            }),
        )
        .sort((a, b) => a.displayOrder - b.displayOrder),
      establishmentId: Id.ensure(schema.establishmentId),
      audit: {
        createdAt: schema.createdAt,
        updatedAt: schema.updatedAt,
        createdBy: schema.createdBy?.id ? Id.ensure(schema.createdBy.id) : null,
        updatedBy: schema.updatedBy?.id ? Id.ensure(schema.updatedBy.id) : null,
      },
    });
  }

  static toEntityList(schemas: ProductSchema[]): Product[] {
    return schemas.map((schema) => this.toEntity(schema));
  }

  static toSchema(aggregate: Product, imagesIds: Id[]): ProductSchema {
    return new ProductSchema({
      id: aggregate.id.value,
      name: aggregate.name,
      description: aggregate.description,
      establishmentId: aggregate.establishmentId.value,
      price: aggregate.price,
      active: aggregate.active,
      promotionType: aggregate.promotion?.type ?? null,
      promotionValue: aggregate.promotion?.value ?? null,
      promotionShowOriginal: aggregate.promotion?.showOriginal ?? false,
      promotionActive: aggregate.promotion?.active ?? false,
      promotionStartAt: aggregate.promotion?.startAt ?? null,
      promotionEndAt: aggregate.promotion?.endAt ?? null,
      canBeReviewed: aggregate.canBeReviewed,
      createdAt: aggregate.audit!.createdAt,
      updatedAt: aggregate.audit!.updatedAt,
      images: aggregate.images.map(
        (image, index) =>
          new ProductImagesSchema({
            id: imagesIds[index]?.value,
            deletedAt: null,
            deletedBy: null,
            imagePath: image.path,
            position: image.position,
            createdAt: aggregate.audit!.createdAt,
            updatedAt: aggregate.audit!.updatedAt,
            product: ProductSchema.from({ id: aggregate.id.value }),
            createdBy: aggregate.audit?.createdBy?.value
              ? CollaboratorRefSchema.from({
                  id: aggregate.audit.createdBy.value,
                })
              : null,
            updatedBy: aggregate.audit?.updatedBy?.value
              ? CollaboratorRefSchema.from({
                  id: aggregate.audit.updatedBy.value,
                })
              : null,
          }),
      ),
      customFields: aggregate.customFields.map(
        (field) =>
          new ProductCustomFieldsSchema({
            id: field.id.value,
            label: field.label,
            fieldType: field.fieldType,
            required: field.required,
            displayOrder: field.displayOrder,
            createdAt: aggregate.audit!.createdAt,
            deletedAt: null,
            product: ProductSchema.from({ id: aggregate.id.value }),
            options: field.options.map(
              (option) =>
                new ProductCustomFieldOptionsSchema({
                  id: option.id.value,
                  label: option.label,
                  displayOrder: option.displayOrder,
                  customField: ProductCustomFieldsSchema.from({
                    id: field.id.value,
                  }),
                }),
            ),
          }),
      ),
      createdBy: aggregate.audit?.createdBy?.value
        ? CollaboratorRefSchema.from({ id: aggregate.audit.createdBy.value })
        : null,
      updatedBy: aggregate.audit?.updatedBy?.value
        ? CollaboratorRefSchema.from({ id: aggregate.audit.updatedBy.value })
        : null,
    });
  }
}
