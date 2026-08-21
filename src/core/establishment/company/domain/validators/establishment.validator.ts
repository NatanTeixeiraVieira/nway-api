import { Establishment } from '@/core/establishment/company/domain/entities/establishment.aggregate';
import { EstablishmentErrorCode } from '@/core/establishment/company/domain/errors/code/establishment-error-code';
import {
  ClassValidatorFields,
  MinLength,
} from '@/shared/domain/validators/class-validator-fields';
import { Notification } from '@/shared/domain/validators/notification';

class EstablishmentRules {
  @MinLength(3)
  name: string;
  legalName: string;
  description: string | null;
  showRelatedProducts: boolean;
  active: boolean;
  complement: string | null;

  constructor(aggregate: Establishment) {
    const {
      name,
      legalName,
      description,
      showRelatedProducts,
      active,
      complement,
    } = aggregate;

    Object.assign(this, {
      name,
      legalName,
      description,
      showRelatedProducts,
      active,
      complement,
    });
  }
}

class EstablishmentValidator extends ClassValidatorFields {
  validate(
    notification: Notification,
    data: Establishment,
    fields?: string[],
  ): boolean {
    const newFields = fields?.length ? fields : undefined;

    this.validateActiveEstablishmentRules(notification, data);
    this.validateOpeningHours(notification, data);

    return super.validate(
      notification,
      new EstablishmentRules(data),
      newFields,
    );
  }

  // Times are stored as wall-clock strings ("HH:mm" from the request,
  // "HH:mm:ss" once read back from the TIME column). Both are zero-padded
  // and fixed-width, so a lexicographic comparison is also a chronological
  // one, and the two values of a single record always share a format.
  private validateOpeningHours(
    notification: Notification,
    data: Establishment,
  ): void {
    for (const openingHour of data.openingHours ?? []) {
      if (openingHour.audit?.deletedAt) continue;

      if (openingHour.endDate <= openingHour.startDate) {
        notification.addError(
          EstablishmentErrorCode.INVALID_OPENING_HOUR_RANGE,
          'openingHours',
        );
      }
    }
  }

  private validateActiveEstablishmentRules(
    notification: Notification,
    data: Establishment,
  ): void {
    if (!data.active) return;

    if (!data.payer) {
      notification.addError(
        EstablishmentErrorCode.ESTABLISHMENT_ACTIVE_REQUIRES_PAYER,
        'payer',
      );
    }

    if (!data.nextDueDate) {
      notification.addError(
        EstablishmentErrorCode.ESTABLISHMENT_ACTIVE_REQUIRES_NEXT_DUE_DATE,
        'nextDueDate',
      );
    }
  }
}

export class EstablishmentValidatorFactory {
  static create() {
    return new EstablishmentValidator();
  }
}
