import { CustomFieldOption } from '@/core/product-catalog/product/domain/entities/custom-field-option.entity';
import {
  CustomField,
  CustomFieldType,
} from '@/core/product-catalog/product/domain/entities/custom-field.entity';
import { ProductErrorCode } from '@/core/product-catalog/product/domain/errors/code/product-error-code';
import { ProductValidatorFactory } from '@/core/product-catalog/product/domain/validators/product.validator';
import { ProductImage } from '@/core/product-catalog/product/domain/vos/image.vo';
import {
  Promotion,
  PromotionType,
} from '@/core/product-catalog/product/domain/vos/promotion.vo';
import { AggregateRoot } from '@/shared/domain/entities/aggregate-root';
import { NotifiableKeys } from '@/shared/domain/validators/notification';
import { Id } from '@/shared/domain/vos/id.vo';

export type CustomFieldCommand = {
  id?: string;
  label: string;
  fieldType: CustomFieldType;
  required: boolean;
  displayOrder: number;
  options: {
    id?: string;
    label: string;
    displayOrder: number;
  }[];
};

export type ProductAudit = {
  createdAt: Date;
  updatedAt: Date;
  createdBy: Id | null;
  updatedBy: Id | null;
};

export type ProductProps = {
  establishmentId: Id;
  name: string;
  description: string | null;
  price: number;
  active: boolean;
  promotion: Promotion | null;
  canBeReviewed: boolean;
  images: ProductImage[];
  customFields: CustomField[];
};

export type ProductCreateCommand = {
  establishmentId: Id;
  name: string;
  price: number;
  description: string | null;
  active: boolean;
  canBeReviewed: boolean;
  images:
    | {
        path: string;
      }[]
    | null;
  promotion: {
    type: PromotionType;
    value: number;
    showOriginal: boolean;
    startAt: Date;
    endAt: Date;
    active: boolean;
  } | null;
  customFields: CustomFieldCommand[];
  createdBy: Id;
};

export type ProductUpdateCommand = {
  name: string;
  price: number;
  description: string | null;
  active: boolean;
  canBeReviewed: boolean;
  images:
    | {
        path: string;
      }[]
    | null;
  promotion: {
    type: PromotionType;
    value: number;
    showOriginal: boolean;
    startAt: Date;
    endAt: Date;
    active: boolean;
  } | null;
  customFields: CustomFieldCommand[];
  updatedBy: Id;
};

export interface Product extends ProductProps {}

export class Product extends AggregateRoot<ProductProps, ProductAudit> {
  static create(props: ProductCreateCommand) {
    const product = new Product({
      establishmentId: props.establishmentId,
      name: props.name,
      price: props.price,
      description: props.description,
      active: props.active,
      canBeReviewed: props.canBeReviewed,
      images:
        props.images?.map(
          ({ path }, index) => new ProductImage({ path, position: index + 1 }),
        ) ?? [],
      promotion: props.promotion
        ? new Promotion({
            type: props.promotion.type,
            value: props.promotion.value,
            showOriginal: props.promotion.showOriginal,
            startAt: props.promotion.startAt,
            endAt: props.promotion.endAt,
            active: props.promotion.active,
          })
        : null,
      customFields: Product.buildCustomFields(props.customFields),
      audit: {
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: props.createdBy,
        updatedBy: props.createdBy,
      },
    });

    product.validatePromotionEndDate(props.promotion);

    return product;
  }

  private static buildCustomFields(
    customFields: CustomFieldCommand[],
  ): CustomField[] {
    return customFields.map(
      (field) =>
        new CustomField({
          id: field.id,
          label: field.label,
          fieldType: field.fieldType,
          required: field.required,
          displayOrder: field.displayOrder,
          options: field.options.map(
            (option) =>
              new CustomFieldOption({
                id: option.id,
                label: option.label,
                displayOrder: option.displayOrder,
              }),
          ),
        }),
    );
  }

  update(props: ProductUpdateCommand) {
    this.props.name = props.name;
    this.props.price = props.price;
    this.props.description = props.description;
    this.props.active = props.active;
    this.props.canBeReviewed = props.canBeReviewed;
    this.props.images =
      props.images?.map(
        ({ path }, index) => new ProductImage({ path, position: index + 1 }),
      ) ?? [];
    this.props.promotion = props.promotion
      ? new Promotion({
          type: props.promotion.type,
          value: props.promotion.value,
          showOriginal: props.promotion.showOriginal,
          startAt: props.promotion.startAt,
          endAt: props.promotion.endAt,
          active: props.promotion.active,
        })
      : null;
    this.props.customFields = Product.buildCustomFields(props.customFields);

    if (this.props.audit) {
      this.props.audit.updatedAt = new Date();
      this.props.audit.updatedBy = props.updatedBy;
    }

    this.validate();
    this.validatePromotionEndDate(props.promotion);
  }

  protected validate(fields?: string[]): void {
    const validator = ProductValidatorFactory.create();
    validator.validate(this.notification, this, fields);

    this.copyErrors('establishmentId');
    this.copyErrors('promotion');
  }

  // Deliberately not part of validate()/ProductValidatorFactory: that runs on
  // every construction, including hydration from persistence
  // (ProductTypeOrmRepositoryMapper builds Promotion straight from stored
  // startAt/endAt), where an ongoing promotion's startAt/endAt are naturally
  // already in the past. This rule only makes sense when a promotion is
  // being newly created or updated, so it's called explicitly from create()
  // and update() instead.
  private validatePromotionEndDate(
    promotion: ProductCreateCommand['promotion'],
  ): void {
    if (promotion && promotion.endAt.getTime() < Date.now()) {
      this.notification.addError(
        ProductErrorCode.PROMOTION_END_DATE_IN_PAST,
        'promotion',
      );
    }
  }

  private copyErrors(key: NotifiableKeys<ProductProps>) {
    if (this[key]) {
      this.notification.copyErrors(this[key].notification);
    }
  }
}
