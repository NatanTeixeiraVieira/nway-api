import { AggregateRoot } from '@/shared/domain/entities/aggregate-root';
import { NotifiableKeys } from '@/shared/domain/validators/notification';
import { Id } from '@/shared/domain/vos/id.vo';

export type FavoriteItemAudit = {
  createdAt?: Date;
};

export type FavoriteItemProps = {
  customerId: Id;
  productId: Id;
};

type FavoriteItemCreateCommand = {
  customerId: Id;
  productId: Id;
};

export interface FavoriteItem extends FavoriteItemProps {}

export class FavoriteItem extends AggregateRoot<
  FavoriteItemProps,
  FavoriteItemAudit
> {
  static create(props: FavoriteItemCreateCommand): FavoriteItem {
    return new FavoriteItem({
      customerId: props.customerId,
      productId: props.productId,
      audit: {
        createdAt: new Date(),
      },
    });
  }

  protected validate(): void {
    this.copyErrors('customerId');
    this.copyErrors('productId');
  }

  private copyErrors(key: NotifiableKeys<FavoriteItemProps>) {
    if (this[key]) {
      this.notification.copyErrors(this[key].notification);
    }
  }
}
