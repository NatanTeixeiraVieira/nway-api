import { ErrorCode } from '@/shared/domain/errors/code/error-code';
import { Coordinates } from '@/shared/domain/vos/coordinates.vo';

describe('Coordinates VO unit tests', () => {
  it('should accept coordinates within valid bounds', () => {
    const coordinates = new Coordinates({
      latitude: -23.5505,
      longitude: -46.6333,
    });

    expect(coordinates.notification.hasErrors()).toBe(false);
  });

  it('should accept coordinates exactly at the boundary', () => {
    const coordinates = new Coordinates({ latitude: 90, longitude: 180 });

    expect(coordinates.notification.hasErrors()).toBe(false);
  });

  it.each([
    ['latitude above 90', { latitude: 90.1, longitude: 0 }],
    ['latitude below -90', { latitude: -90.1, longitude: 0 }],
    ['longitude above 180', { latitude: 0, longitude: 180.1 }],
    ['longitude below -180', { latitude: 0, longitude: -180.1 }],
  ])('should reject %s', (_description, props) => {
    const coordinates = new Coordinates(props);

    expect(coordinates.notification.hasErrors()).toBe(true);
    expect(coordinates.notification.toJSON()).toContainEqual({
      coordinates: [ErrorCode.INVALID_COORDINATES],
    });
  });
});
