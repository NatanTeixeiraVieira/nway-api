import { Collaborator } from '@/core/establishment/collaborator/domain/entities/collaborator.aggregate';
import {
  ClassValidatorFields,
  IsOptional,
  IsUUID,
  Length,
} from '@/shared/domain/validators/class-validator-fields';
import { Notification } from '@/shared/domain/validators/notification';

class CollaboratorRules {
  name: string;

  @Length(6)
  verifyEmailCode: string;

  @IsOptional()
  @IsUUID()
  forgotPasswordEmailVerificationToken: string | null;

  active: boolean;

  constructor(aggregate: Collaborator) {
    Object.assign(this, aggregate);
  }
}

class CollaboratorValidator extends ClassValidatorFields {
  validate(
    notification: Notification,
    data: Collaborator,
    fields?: string[],
  ): boolean {
    const newFields = fields?.length ? fields : undefined;

    return super.validate(notification, new CollaboratorRules(data), newFields);
  }
}

export class CollaboratorValidatorFactory {
  static create() {
    return new CollaboratorValidator();
  }
}
