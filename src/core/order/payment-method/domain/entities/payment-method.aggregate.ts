import { PaymentMethodValidatorFactory } from '@/core/order/payment-method/domain/validators/payment-method.validator';
import { AggregateRoot } from '@/shared/domain/entities/aggregate-root';
import { NotifiableKeys } from '@/shared/domain/validators/notification';
import { Id } from '@/shared/domain/vos/id.vo';

export type PaymentMethodAudit = {
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
  createdBy: Id;
  updatedBy: Id;
  deletedBy: Id | null;
};

export type PaymentMethodProps = {
  establishmentId: Id;
  name: string;
  code: string | null;
  active: boolean;
};

type PaymentMethodCreateCommand = {
  establishmentId: Id;
  name: string;
  code?: string;
  createdBy: Id;
};

type PaymentMethodUpdateCommand = {
  name: string;
  updatedBy: Id;
};

type PaymentMethodDeleteCommand = {
  deletedBy: Id;
};

type PaymentMethodChangeActiveCommand = {
  active: boolean;
  updatedBy: Id;
};

export interface PaymentMethod extends PaymentMethodProps {}

export class PaymentMethod extends AggregateRoot<
  PaymentMethodProps,
  PaymentMethodAudit
> {
  static create(props: PaymentMethodCreateCommand): PaymentMethod {
    return new PaymentMethod({
      establishmentId: props.establishmentId,
      name: props.name,
      code: props.code ?? null,
      active: true,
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

  update(props: PaymentMethodUpdateCommand): void {
    this.props.name = props.name;
    this.props.audit!.updatedAt = new Date();
    this.props.audit!.updatedBy = props.updatedBy;
    this.validate();
  }

  changeActivation(props: PaymentMethodChangeActiveCommand): void {
    this.props.active = props.active;
    this.props.audit!.updatedAt = new Date();
    this.props.audit!.updatedBy = props.updatedBy;
    this.validate();
  }

  delete(props: PaymentMethodDeleteCommand): void {
    this.props.audit!.deletedAt = new Date();
    this.props.audit!.deletedBy = props.deletedBy;
    this.validate();
  }

  protected validate(fields?: string[]): void {
    const validator = PaymentMethodValidatorFactory.create();
    validator.validate(this.notification, this, fields);

    this.copyErrors('establishmentId');
  }

  private copyErrors(key: NotifiableKeys<PaymentMethodProps>) {
    if (this[key]) {
      this.notification.copyErrors(this[key].notification);
    }
  }
}
