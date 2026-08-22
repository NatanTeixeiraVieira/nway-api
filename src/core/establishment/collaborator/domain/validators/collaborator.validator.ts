import { Collaborator } from '@/core/establishment/collaborator/domain/entities/collaborator.aggregate';
import {
  ClassValidatorFields,
  IsDate,
  IsOptional,
  IsString,
  Length,
} from '@/shared/domain/validators/class-validator-fields';
import { Notification } from '@/shared/domain/validators/notification';

class CollaboratorRules {
  name: string;

  @Length(6, 6)
  @IsOptional()
  verifyEmailCode: string | null;

  @IsOptional()
  @IsString()
  resetPasswordToken: string | null;

  @IsDate()
  @IsOptional()
  resetPasswordTokenCreatedAt: Date | null;

  @IsDate()
  @IsOptional()
  verifyEmailCodeCreatedAt: Date | null;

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
