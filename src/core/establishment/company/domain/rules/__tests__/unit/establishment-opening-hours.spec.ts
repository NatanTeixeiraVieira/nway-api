import {
  computeIsOpenNow,
  computeNextOpeningBoundary,
  OpeningHourWindow,
} from '@/core/establishment/company/domain/rules/establishment-opening-hours';

// UUIDs copiados de establishment-opening-hours.ts (Sunday..Saturday).
const MONDAY_ID = '1f2f5b61-2cf7-4473-aab5-2db96d0f8a87';
const TUESDAY_ID = 'd7c95973-22dd-4b68-8c85-4c0c72d48a4d';
const WEDNESDAY_ID = '6a4a28bc-cdd2-4f8b-a95d-8f56d5c1e4d2';

describe('computeIsOpenNow unit tests', () => {
  const openingHours: OpeningHourWindow[] = [
    { weekdayId: MONDAY_ID, startTime: '09:00:00', endTime: '18:00:00' },
  ];

  it('should return true when now is inside a window for today', () => {
    // 2024-06-10 is a Monday; 12:00 in America/Sao_Paulo -> 15:00Z.
    const referenceDate = new Date('2024-06-10T15:00:00Z');

    expect(computeIsOpenNow(openingHours, referenceDate)).toBe(true);
  });

  it('should return false when now is outside every window for today', () => {
    const referenceDate = new Date('2024-06-10T23:00:00Z'); // 20:00 local

    expect(computeIsOpenNow(openingHours, referenceDate)).toBe(false);
  });

  it('should return false on a day with no configured window', () => {
    const referenceDate = new Date('2024-06-11T15:00:00Z'); // Tuesday, 12:00 local

    expect(computeIsOpenNow(openingHours, referenceDate)).toBe(false);
  });
});

describe('computeNextOpeningBoundary unit tests', () => {
  it('should return isOpenNow=true and the closing time when currently open', () => {
    const openingHours: OpeningHourWindow[] = [
      { weekdayId: MONDAY_ID, startTime: '09:00:00', endTime: '18:00:00' },
    ];
    const referenceDate = new Date('2024-06-10T15:00:00Z'); // Monday, 12:00 local

    expect(computeNextOpeningBoundary(openingHours, referenceDate)).toEqual({
      isOpenNow: true,
      nextBoundaryType: 'closes',
      nextBoundaryTime: '18:00',
      nextBoundaryWeekdayId: null,
    });
  });

  it('should return the later endTime among overlapping windows for today', () => {
    const openingHours: OpeningHourWindow[] = [
      { weekdayId: MONDAY_ID, startTime: '09:00:00', endTime: '13:00:00' },
      { weekdayId: MONDAY_ID, startTime: '11:00:00', endTime: '18:00:00' },
    ];
    const referenceDate = new Date('2024-06-10T15:00:00Z'); // Monday, 12:00 local

    expect(
      computeNextOpeningBoundary(openingHours, referenceDate).nextBoundaryTime,
    ).toBe('18:00');
  });

  it('should return the opening time later today when closed but reopening today', () => {
    const openingHours: OpeningHourWindow[] = [
      { weekdayId: MONDAY_ID, startTime: '09:00:00', endTime: '12:00:00' },
      { weekdayId: MONDAY_ID, startTime: '14:00:00', endTime: '18:00:00' },
    ];
    const referenceDate = new Date('2024-06-10T15:30:00Z'); // Monday, 12:30 local (between windows)

    expect(computeNextOpeningBoundary(openingHours, referenceDate)).toEqual({
      isOpenNow: false,
      nextBoundaryType: 'opens',
      nextBoundaryTime: '14:00',
      nextBoundaryWeekdayId: MONDAY_ID,
    });
  });

  it('should walk forward to the next day with a configured window, returning that day', () => {
    const openingHours: OpeningHourWindow[] = [
      { weekdayId: WEDNESDAY_ID, startTime: '09:00:00', endTime: '18:00:00' },
    ];
    const referenceDate = new Date('2024-06-10T15:00:00Z'); // Monday, 12:00 local

    expect(computeNextOpeningBoundary(openingHours, referenceDate)).toEqual({
      isOpenNow: false,
      nextBoundaryType: 'opens',
      nextBoundaryTime: '09:00',
      nextBoundaryWeekdayId: WEDNESDAY_ID,
    });
  });

  it('should not consider a window for today that has already ended', () => {
    const openingHours: OpeningHourWindow[] = [
      { weekdayId: MONDAY_ID, startTime: '09:00:00', endTime: '12:00:00' },
      { weekdayId: TUESDAY_ID, startTime: '10:00:00', endTime: '18:00:00' },
    ];
    const referenceDate = new Date('2024-06-10T23:00:00Z'); // Monday, 20:00 local (after today's window)

    expect(computeNextOpeningBoundary(openingHours, referenceDate)).toEqual({
      isOpenNow: false,
      nextBoundaryType: 'opens',
      nextBoundaryTime: '10:00',
      nextBoundaryWeekdayId: TUESDAY_ID,
    });
  });

  it('should return null boundaries when there are no opening hours at all', () => {
    const referenceDate = new Date('2024-06-10T15:00:00Z');

    expect(computeNextOpeningBoundary([], referenceDate)).toEqual({
      isOpenNow: false,
      nextBoundaryType: null,
      nextBoundaryTime: null,
      nextBoundaryWeekdayId: null,
    });
  });
});
