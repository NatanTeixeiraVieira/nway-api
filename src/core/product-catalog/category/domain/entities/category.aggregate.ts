import { CategoryProducts } from '@/core/product-catalog/category/domain/entities/category-products.entity';
import { CategoryValidatorFactory } from '@/core/product-catalog/category/domain/validators/category.validator';
import { AggregateRoot } from '@/shared/domain/entities/aggregate-root';
import { NotifiableKeys } from '@/shared/domain/validators/notification';
import { Id } from '@/shared/domain/vos/id.vo';

export type CategoryAudit = {
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
  createdBy: Id | null;
  updatedBy: Id | null;
  deletedBy: Id | null;
};

export type CategoryProps = {
  establishmentId: Id;
  name: string;
  position: number | null;
  products: CategoryProducts[];
};

export interface Category extends CategoryProps {}

type CategoryCreateCommand = {
  establishmentId: Id;
  lastPosition: number | null;
  name: string;
  createdBy: Id;
};

type CategoryUpdateCommand = {
  name: string;
  updatedBy: Id;
};

type CategoryDeleteCommand = {
  deletedBy: Id;
};

type ReorderCommand = {
  position: number;
  updatedBy: Id;
};

type VinculateProductInCategoryCommand = {
  productId: Id;
  position: number;
};

type ReorderProductsCommand = {
  items: {
    productId: Id;
    position: number;
  }[];
  updatedBy: Id;
};

export class Category extends AggregateRoot<CategoryProps, CategoryAudit> {
  static create(props: CategoryCreateCommand) {
    return new Category({
      establishmentId: props.establishmentId,
      name: props.name,
      position: (props.lastPosition ?? 0) + 1,
      audit: {
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        createdBy: props.createdBy,
        updatedBy: props.createdBy,
        deletedBy: null,
      },
      products: [],
    });
  }

  update(props: CategoryUpdateCommand): void {
    this.props.name = props.name;
    this.props.audit!.updatedAt = new Date();
    this.props.audit!.updatedBy = props.updatedBy;
    this.validate();
  }

  delete(props: CategoryDeleteCommand): void {
    this.props.audit!.deletedAt = new Date();
    this.props.audit!.deletedBy = props.deletedBy;
    this.props.position = null;
    this.validate();
  }

  reorder(props: ReorderCommand): void {
    this.props.position = props.position;
    this.props.audit!.updatedAt = new Date();
    this.props.audit!.updatedBy = props.updatedBy;
    this.validate();
  }

  vinculateProductInCategory(props: VinculateProductInCategoryCommand) {
    this.props.products = this.products.filter(
      (product) => !product.productId.equals(props.productId),
    );
    this.products.push(
      new CategoryProducts({
        position: props.position,
        productId: props.productId,
      }),
    );
  }

  reorderProducts(props: ReorderProductsCommand): void {
    this.products.forEach((product) => {
      const item = props.items.find((i) =>
        i.productId.equals(product.productId),
      );
      if (item) {
        product.position = item.position;
      }
    });
    this.props.audit!.updatedAt = new Date();
    this.props.audit!.updatedBy = props.updatedBy;
    this.validate();
  }

  protected validate(fields?: string[]): void {
    const validator = CategoryValidatorFactory.create();
    validator.validate(this.notification, this, fields);

    this.copyErrors('establishmentId');
  }

  private copyErrors(key: NotifiableKeys<CategoryProps>) {
    if (this[key]) {
      this.notification.copyErrors(this[key].notification);
    }
  }
}
