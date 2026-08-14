import { CustomerErrorCode } from '@/core/customer/profile/domain/errors/code/customer-error-code';
import { CustomerValidatorFactory } from '@/core/customer/profile/domain/validators/customer.validator';
import { AggregateRoot } from '@/shared/domain/entities/aggregate-root';
import { NotifiableKeys } from '@/shared/domain/validators/notification';
import { Cpf } from '@/shared/domain/vos/cpf.vo';
import { Email } from '@/shared/domain/vos/email.vo';
import { PhoneNumber } from '@/shared/domain/vos/phone-number.vo';

export type CustomerAudit = {
  createdAt: Date;
  updatedAt: Date;
  disabledAt: Date | null;
};

export type CustomerProps = {
  name: string;
  email: Email;
  cpf: Cpf | null;
  phoneNumber: PhoneNumber | null;
  active: boolean;
};

type CustomerRegisterCommand = {
  name: string;
  email: string;
};

type CustomerUpdateCommand = {
  name: string;
  email: string;
  phoneNumber: string | null;
};

export interface Customer extends CustomerProps {}

export class Customer extends AggregateRoot<CustomerProps, CustomerAudit> {
  static register(props: CustomerRegisterCommand): Customer {
    return new Customer({
      name: props.name,
      email: new Email(props.email),
      cpf: null,
      phoneNumber: null,
      active: true,
      audit: {
        createdAt: new Date(),
        updatedAt: new Date(),
        disabledAt: null,
      },
    });
  }

  update(props: CustomerUpdateCommand): void {
    this.props.name = props.name;
    this.props.email = new Email(props.email);
    this.props.phoneNumber = props.phoneNumber
      ? new PhoneNumber(props.phoneNumber)
      : null;
    this.props.audit!.updatedAt = new Date();
    this.validate();
  }

  setCpf(cpf: string): void {
    if (this.props.cpf !== null) {
      this.notification.addError(CustomerErrorCode.CPF_ALREADY_DEFINED, 'cpf');
      return;
    }

    this.props.cpf = new Cpf(cpf);
    this.props.audit!.updatedAt = new Date();
    this.validate();
  }

  deactivate(): void {
    this.props.active = false;
    this.props.audit!.disabledAt = new Date();
    this.props.audit!.updatedAt = new Date();
    this.validate();
  }

  reactivate(): void {
    this.props.active = true;
    this.props.audit!.disabledAt = null;
    this.props.audit!.updatedAt = new Date();
    this.validate();
  }

  protected validate(fields?: string[]) {
    const validator = CustomerValidatorFactory.create();
    validator.validate(this.notification, this, fields);

    this.copyErrors('cpf');
    this.copyErrors('email');
    this.copyErrors('phoneNumber');
  }

  private copyErrors(key: NotifiableKeys<CustomerProps>) {
    if (this[key]) {
      this.notification.copyErrors(this[key].notification);
    }
  }
}
