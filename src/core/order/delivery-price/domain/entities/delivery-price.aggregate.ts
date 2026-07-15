import { DeliveryPriceValidatorFactory } from '@/core/order/delivery-price/domain/validators/delivery-price.validator';
import { AggregateRoot } from '@/shared/domain/entities/aggregate-root';
import { NotifiableKeys } from '@/shared/domain/validators/notification';
import { Id } from '@/shared/domain/vos/id.vo';

export type DeliveryPriceAudit = {
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
  createdBy: Id;
  updatedBy: Id;
  deletedBy: Id | null;
};

export type DeliveryPriceProps = {
  establishmentId: Id;
  radiusKm: number;
  price: number;
};

type DeliveryPriceCreateCommand = {
  establishmentId: Id;
  radiusKm: number;
  price: number;
  createdBy: Id;
};

type DeliveryPriceUpdateCommand = {
  radiusKm: number;
  price: number;
  updatedBy: Id;
};

type DeliveryPriceDeleteCommand = {
  deletedBy: Id;
};

export interface DeliveryPrice extends DeliveryPriceProps {}

export class DeliveryPrice extends AggregateRoot<
  DeliveryPriceProps,
  DeliveryPriceAudit
> {
  static create(props: DeliveryPriceCreateCommand): DeliveryPrice {
    return new DeliveryPrice({
      establishmentId: props.establishmentId,
      price: props.price,
      radiusKm: props.radiusKm,
      audit: {
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        createdBy: props.createdBy,
        updatedBy: props.createdBy,
        deletedBy: null,
      },
    });
  }

  update(props: DeliveryPriceUpdateCommand): void {
    this.props.price = props.price;
    this.props.radiusKm = props.radiusKm;
    this.props.audit!.updatedAt = new Date();
    this.props.audit!.updatedBy = props.updatedBy;
    this.validate();
  }

  delete(props: DeliveryPriceDeleteCommand): void {
    this.props.audit!.deletedAt = new Date();
    this.props.audit!.deletedBy = props.deletedBy;
    this.validate();
  }

  protected validate(fields?: string[]): void {
    const validator = DeliveryPriceValidatorFactory.create();
    validator.validate(this.notification, this, fields);

    this.copyErrors('establishmentId');
  }

  private copyErrors(key: NotifiableKeys<DeliveryPriceProps>) {
    if (this[key]) {
      this.notification.copyErrors(this[key].notification);
    }
  }
}
