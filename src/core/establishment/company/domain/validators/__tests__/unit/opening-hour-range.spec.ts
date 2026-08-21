import { EstablishmentErrorCode } from '@/core/establishment/company/domain/errors/code/establishment-error-code';
import { EstablishmentDataBuilder } from '@/core/establishment/company/domain/testing/helpers/establishment-data-builder';
import { Id } from '@/shared/domain/vos/id.vo';

const MONDAY_ID = '1f2f5b61-2cf7-4473-aab5-2db96d0f8a87';

const addOpeningHour = (startDate: string, endDate: string) => {
  const establishment = EstablishmentDataBuilder();

  establishment.addOpeningHour({
    addedBy: Id.ensure(),
    startDate,
    endDate,
    weekdayId: MONDAY_ID,
  });

  return establishment;
};

describe('Establishment opening-hour range unit tests', () => {
  it('should accept a range that closes after it opens', () => {
    const establishment = addOpeningHour('09:00', '18:00');

    expect(establishment.notification.toJSON()).not.toContainEqual({
      openingHours: [EstablishmentErrorCode.INVALID_OPENING_HOUR_RANGE],
    });
  });

  it('should reject a range that closes before it opens', () => {
    const establishment = addOpeningHour('18:00', '09:00');

    expect(establishment.notification.toJSON()).toContainEqual({
      openingHours: [EstablishmentErrorCode.INVALID_OPENING_HOUR_RANGE],
    });
  });

  it('should reject a zero-length range', () => {
    const establishment = addOpeningHour('09:00', '09:00');

    expect(establishment.notification.toJSON()).toContainEqual({
      openingHours: [EstablishmentErrorCode.INVALID_OPENING_HOUR_RANGE],
    });
  });

  // Values read back from the TIME column carry seconds; the comparison has
  // to keep working for those, not just for the "HH:mm" the request sends.
  it('should compare correctly for values that came back from the database', () => {
    const establishment = addOpeningHour('09:00:00', '18:00:00');

    expect(establishment.notification.toJSON()).not.toContainEqual({
      openingHours: [EstablishmentErrorCode.INVALID_OPENING_HOUR_RANGE],
    });
  });
});
