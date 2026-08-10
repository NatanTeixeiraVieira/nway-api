import { CustomerAddressValidatorFactory } from '@/core/customer/customer-addresses/domain/validators/customer-address.validator';
import { AggregateRoot } from '@/shared/domain/entities/aggregate-root';
import { NotifiableKeys } from '@/shared/domain/validators/notification';
import { Id } from '@/shared/domain/vos/id.vo';
import { PostalCode } from '@/shared/domain/vos/postal-code.vo';

export type CustomerAddressAudit = {
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
};

export type CustomerAddressProps = {
  customerId: Id;
  name: string;
  postalCode: PostalCode;
  street: string;
  streetNumber: string | null;
  complement: string | null;
  neighborhood: string | null;
  cityId: Id;
  isDefault: boolean;
};

type CustomerAddressCreateCommand = {
  customerId: Id;
  name: string;
  postalCode: string;
  street: string;
  streetNumber: string | null;
  complement: string | null;
  neighborhood: string | null;
  cityId: Id;
  isDefault: boolean;
};

type CustomerAddressUpdateCommand = {
  name: string;
  postalCode: string;
  street: string;
  streetNumber: string | null;
  complement: string | null;
  neighborhood: string | null;
  cityId: Id;
};

export interface CustomerAddress extends CustomerAddressProps {}

export class CustomerAddress extends AggregateRoot<
  CustomerAddressProps,
  CustomerAddressAudit
> {
  static create(props: CustomerAddressCreateCommand): CustomerAddress {
    return new CustomerAddress({
      customerId: props.customerId,
      name: props.name,
      postalCode: new PostalCode(props.postalCode),
      street: props.street,
      streetNumber: props.streetNumber,
      complement: props.complement,
      neighborhood: props.neighborhood,
      cityId: props.cityId,
      isDefault: props.isDefault,
      audit: {
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
      },
    });
  }

  update(props: CustomerAddressUpdateCommand): void {
    this.props.name = props.name;
    this.props.postalCode = new PostalCode(props.postalCode);
    this.props.street = props.street;
    this.props.streetNumber = props.streetNumber;
    this.props.complement = props.complement;
    this.props.neighborhood = props.neighborhood;
    this.props.cityId = props.cityId;
    this.props.audit!.updatedAt = new Date();
    this.validate();
  }

  delete(): void {
    this.props.audit!.deletedAt = new Date();
    this.validate();
  }

  markAsDefault(): void {
    this.props.isDefault = true;
    this.props.audit!.updatedAt = new Date();
    this.validate();
  }

  unmarkAsDefault(): void {
    this.props.isDefault = false;
    this.props.audit!.updatedAt = new Date();
    this.validate();
  }

  protected validate(fields?: string[]): void {
    const validator = CustomerAddressValidatorFactory.create();
    validator.validate(this.notification, this, fields);

    this.copyErrors('postalCode');
    this.copyErrors('cityId');
    this.copyErrors('customerId');
  }

  private copyErrors(key: NotifiableKeys<CustomerAddressProps>) {
    if (this[key]) {
      this.notification.copyErrors(this[key].notification);
    }
  }
}
