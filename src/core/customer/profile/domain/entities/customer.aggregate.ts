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
  resetPasswordToken: string | null;
  resetPasswordTokenCreatedAt: Date | null;
  emailVerified: Date | null;
  verifyEmailToken: string | null;
  verifyEmailTokenCreatedAt: Date | null;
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

export const resetPasswordTokenExpiresTimeInMs = 60 * 60 * 1000; // 60 minutes
export const verifyEmailTokenExpiresTimeInMs = 24 * 60 * 60 * 1000; // 24 hours

export class Customer extends AggregateRoot<CustomerProps, CustomerAudit> {
  static register(props: CustomerRegisterCommand): Customer {
    return new Customer({
      name: props.name,
      email: new Email(props.email),
      cpf: null,
      phoneNumber: null,
      active: true,
      resetPasswordToken: null,
      resetPasswordTokenCreatedAt: null,
      emailVerified: null,
      verifyEmailToken: null,
      verifyEmailTokenCreatedAt: null,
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

  requestPasswordReset(token: string): void {
    this.props.resetPasswordToken = token;
    this.props.resetPasswordTokenCreatedAt = new Date();
  }

  // Invalidates the token immediately on match, mirroring
  // Establishment.confirmReactivation() — this is what makes the reset
  // link single-use.
  confirmPasswordReset(token: string): void {
    const isTokenInvalid =
      !this.props.resetPasswordToken ||
      !this.props.resetPasswordTokenCreatedAt ||
      Date.now() - this.props.resetPasswordTokenCreatedAt.getTime() >
        resetPasswordTokenExpiresTimeInMs;

    if (!isTokenInvalid && token === this.props.resetPasswordToken) {
      this.props.resetPasswordToken = null;
      this.props.resetPasswordTokenCreatedAt = null;
      this.validate();
      return;
    }

    this.notification.addError(
      CustomerErrorCode.RESET_PASSWORD_TOKEN_INVALID_OR_EXPIRED,
    );
  }

  requestEmailVerification(token: string): void {
    this.props.verifyEmailToken = token;
    this.props.verifyEmailTokenCreatedAt = new Date();
  }

  // Same single-use-token shape as confirmPasswordReset(), but also stamps
  // emailVerified — that timestamp is what CustomerLoginUseCase gates on.
  confirmEmailVerification(token: string): void {
    const isTokenInvalid =
      !this.props.verifyEmailToken ||
      !this.props.verifyEmailTokenCreatedAt ||
      Date.now() - this.props.verifyEmailTokenCreatedAt.getTime() >
        verifyEmailTokenExpiresTimeInMs;

    if (!isTokenInvalid && token === this.props.verifyEmailToken) {
      this.props.emailVerified = new Date();
      this.props.verifyEmailToken = null;
      this.props.verifyEmailTokenCreatedAt = null;
      this.validate();
      return;
    }

    this.notification.addError(
      CustomerErrorCode.EMAIL_VERIFICATION_TOKEN_INVALID_OR_EXPIRED,
    );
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
