import { Entity } from '@/shared/domain/entities/entity';
import { Id } from '@/shared/domain/vos/id.vo';

type CategoryProductsAudit = {
  createdAt: Date;
  createdBy: Id;
};

type CategoryProductsProps = {
  productId: Id;
  position: number;
};

export interface CategoryProducts extends CategoryProductsProps {}

export class CategoryProducts extends Entity<
  CategoryProductsProps,
  CategoryProductsAudit
> {
  set position(position: number) {
    this.props.position = position;
  }
}
