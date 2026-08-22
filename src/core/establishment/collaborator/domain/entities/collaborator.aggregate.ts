import { CollaboratorErrorCode } from '@/core/establishment/collaborator/domain/repositories/collaborator-error-code';
import { isCollaboratorEnabled } from '@/core/establishment/collaborator/domain/rules/collaborator-status';
import { CollaboratorValidatorFactory } from '@/core/establishment/collaborator/domain/validators/collaborator.validator';
import { AggregateRoot } from '@/shared/domain/entities/aggregate-root';
import { NotifiableKeys } from '@/shared/domain/validators/notification';
import { Email } from '@/shared/domain/vos/email.vo';
import { Id } from '@/shared/domain/vos/id.vo';

export type CollaboratorAudit = {
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
  createdBy: Id | null;
  updatedBy: Id | null;
  deletedBy: Id | null;
};

export type CollaboratorProps = {
  establishmentId: Id;
  name: string;
  email: Email;
  emailVerified: Date | null;
  verifyEmailCode: string | null;
  verifyEmailCodeCreatedAt: Date | null;
  verifyEmailCodeAttempts: number;
  resetPasswordToken: string | null;
  resetPasswordTokenCreatedAt: Date | null;
  roleId: Id;
  active: boolean;
};

type CollaboratorCreateAdminCommand = {
  establishmentId: Id;
  roleId: Id;
  name: string;
  email: string;
  verifyEmailCode: string;
};

type CollaboratorCreateCommand = {
  establishmentId: Id;
  roleId: Id;
  name: string;
  email: string;
  active: boolean;
  createdBy: Id;
};

type CollaboratorUpdateCommand = {
  roleId: Id;
  name: string;
  email: string;
  active: boolean;
  updatedBy: Id;
};

type CollaboratorDeleteCommand = {
  deletedBy: Id;
};

export interface Collaborator extends CollaboratorProps {}

export const verifyEmailCodeExpiresTimeInMs = 5 * 60 * 1000; // 5 minutes

// A 6-digit numeric code is a 10^6 space. The expiry window alone does not
// make that safe to guess at, so a code is burned after this many wrong
// tries and the collaborator has to request a fresh one.
export const verifyEmailCodeMaxAttempts = 5;

export const resetPasswordTokenExpiresTimeInMs = 60 * 60 * 1000; // 60 minutes

export const verifyEmailCodeResendCooldownInMs = 30 * 1000; // 30 seconds

export class Collaborator extends AggregateRoot<
  CollaboratorProps,
  CollaboratorAudit
> {
  static createCollaboratorAdmin(
    props: CollaboratorCreateAdminCommand,
  ): Collaborator {
    return new Collaborator({
      establishmentId: props.establishmentId,
      name: props.name,
      email: new Email(props.email),
      emailVerified: null,
      verifyEmailCodeCreatedAt: new Date(),
      verifyEmailCode: props.verifyEmailCode,
      verifyEmailCodeAttempts: 0,
      resetPasswordToken: null,
      resetPasswordTokenCreatedAt: null,
      roleId: props.roleId,
      active: false,
      audit: {
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        createdBy: null,
        updatedBy: null,
        deletedBy: null,
      },
    });
  }

  static create(props: CollaboratorCreateCommand): Collaborator {
    return new Collaborator({
      establishmentId: props.establishmentId,
      name: props.name,
      email: new Email(props.email),
      emailVerified: new Date(),
      verifyEmailCodeCreatedAt: null,
      verifyEmailCode: null,
      verifyEmailCodeAttempts: 0,
      resetPasswordToken: null,
      resetPasswordTokenCreatedAt: null,
      roleId: props.roleId,
      active: props.active,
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

  update(props: CollaboratorUpdateCommand): void {
    this.props.roleId = props.roleId;
    this.props.name = props.name;
    this.props.email = new Email(props.email);
    this.props.active = props.active;
    this.props.audit!.updatedAt = new Date();
    this.props.audit!.updatedBy = props.updatedBy;
    this.validate();
  }

  delete(props: CollaboratorDeleteCommand): void {
    this.props.audit!.deletedAt = new Date();
    this.props.audit!.deletedBy = props.deletedBy;
    this.validate();
  }

  checkEmail(code: string) {
    if (!this.verifyEmailCodeCreatedAt) {
      this.notification.addError(
        CollaboratorErrorCode.INVALID_VERIFY_EMAIL_CODE,
        'verifyEmailCodeCreatedAt',
      );
    }

    const isCodeInvalid =
      !this.verifyEmailCodeCreatedAt ||
      Date.now() - this.verifyEmailCodeCreatedAt.getTime() >
        verifyEmailCodeExpiresTimeInMs;

    if (!isCodeInvalid && code === this.verifyEmailCode) {
      this.props.emailVerified = new Date();
      this.props.verifyEmailCode = null;
      this.props.verifyEmailCodeCreatedAt = null;
      this.props.verifyEmailCodeAttempts = 0;
      this.validate();
      return;
    }

    this.props.verifyEmailCodeAttempts =
      (this.props.verifyEmailCodeAttempts ?? 0) + 1;

    if (this.props.verifyEmailCodeAttempts >= verifyEmailCodeMaxAttempts) {
      this.props.verifyEmailCode = null;
      this.props.verifyEmailCodeCreatedAt = null;

      this.notification.addError(
        CollaboratorErrorCode.VERIFY_EMAIL_CODE_ATTEMPTS_EXCEEDED,
        'verifyEmailCode',
      );

      return;
    }

    this.notification.addError(
      CollaboratorErrorCode.INVALID_VERIFY_EMAIL_CODE,
      'verifyEmailCode',
    );
  }

  activate(): void {
    this.props.active = true;
    this.validate();
  }

  // Reuses verifyEmailCodeCreatedAt both as the code's expiry anchor
  // (checkEmail) and, here, as the "last sent at" timestamp for the
  // resend cooldown — no extra column needed.
  resendVerifyEmailCode(newCode: string): void {
    if (this.props.emailVerified) {
      this.notification.addError(
        CollaboratorErrorCode.EMAIL_ALREADY_VERIFIED,
        'emailVerified',
      );
      return;
    }

    const isCooldownActive =
      !!this.props.verifyEmailCodeCreatedAt &&
      Date.now() - this.props.verifyEmailCodeCreatedAt.getTime() <
        verifyEmailCodeResendCooldownInMs;

    if (isCooldownActive) {
      this.notification.addError(
        CollaboratorErrorCode.RESEND_VERIFY_EMAIL_CODE_COOLDOWN,
        'verifyEmailCode',
      );
      return;
    }

    this.props.verifyEmailCode = newCode;
    this.props.verifyEmailCodeCreatedAt = new Date();
    this.props.verifyEmailCodeAttempts = 0;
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
      CollaboratorErrorCode.RESET_PASSWORD_TOKEN_INVALID_OR_EXPIRED,
    );
  }

  isEnabled(): boolean {
    return isCollaboratorEnabled({
      active: this.active,
      emailVerified: this.emailVerified,
    });
  }

  protected validate(fields?: string[]): void {
    const validator = CollaboratorValidatorFactory.create();
    validator.validate(this.notification, this, fields);

    this.copyErrors('email');
    this.copyErrors('establishmentId');
    this.copyErrors('roleId');
  }

  private copyErrors(key: NotifiableKeys<CollaboratorProps>) {
    if (this[key]) {
      this.notification.copyErrors(this[key].notification);
    }
  }
}
