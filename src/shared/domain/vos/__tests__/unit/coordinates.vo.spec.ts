import { ErrorCode } from '@/shared/domain/errors/code/error-code';
import { Coordinates } from '@/shared/domain/vos/coordinates.vo';

describe('Coordinates unit tests', () => {
  describe('Constructor and validation', () => {
    it('should create valid coordinates without errors', () => {
      const coordinates = new Coordinates({
        latitude: 0,
        longitude: 0,
      });

      expect(coordinates.latitude).toBe(0);
      expect(coordinates.longitude).toBe(0);
      expect(coordinates.notification.hasErrors()).toBeFalsy();
    });

    it('should create valid coordinates at boundary values', () => {
      const testCases = [
        { latitude: 90, longitude: 0 },
        { latitude: -90, longitude: 0 },
        { latitude: 0, longitude: 180 },
        { latitude: 0, longitude: -180 },
        { latitude: 90, longitude: 180 },
        { latitude: -90, longitude: -180 },
      ];

      testCases.forEach(({ latitude, longitude }) => {
        const coordinates = new Coordinates({ latitude, longitude });

        expect(coordinates.latitude).toBe(latitude);
        expect(coordinates.longitude).toBe(longitude);
        expect(coordinates.notification.hasErrors()).toBeFalsy();
      });
    });

    it('should add error when latitude is greater than 90', () => {
      const coordinates = new Coordinates({
        latitude: 91,
        longitude: 0,
      });

      expect(coordinates.latitude).toBe(91);
      expect(coordinates.longitude).toBe(0);
      expect(coordinates.notification.hasErrors()).toBeTruthy();
      expect(coordinates.notification.toJSON()).toContainEqual({
        coordinates: [ErrorCode.INVALID_COORDINATES],
      });
    });

    it('should add error when latitude is less than -90', () => {
      const coordinates = new Coordinates({
        latitude: -91,
        longitude: 0,
      });

      expect(coordinates.latitude).toBe(-91);
      expect(coordinates.longitude).toBe(0);
      expect(coordinates.notification.hasErrors()).toBeTruthy();
      expect(coordinates.notification.toJSON()).toContainEqual({
        coordinates: [ErrorCode.INVALID_COORDINATES],
      });
    });

    it('should add error when longitude is greater than 180', () => {
      const coordinates = new Coordinates({
        latitude: 0,
        longitude: 181,
      });

      expect(coordinates.latitude).toBe(0);
      expect(coordinates.longitude).toBe(181);
      expect(coordinates.notification.hasErrors()).toBeTruthy();
      expect(coordinates.notification.toJSON()).toContainEqual({
        coordinates: [ErrorCode.INVALID_COORDINATES],
      });
    });

    it('should add error when longitude is less than -180', () => {
      const coordinates = new Coordinates({
        latitude: 0,
        longitude: -181,
      });

      expect(coordinates.latitude).toBe(0);
      expect(coordinates.longitude).toBe(-181);
      expect(coordinates.notification.hasErrors()).toBeTruthy();
      expect(coordinates.notification.toJSON()).toContainEqual({
        coordinates: [ErrorCode.INVALID_COORDINATES],
      });
    });

    it('should add error when both latitude and longitude are invalid', () => {
      const coordinates = new Coordinates({
        latitude: 91,
        longitude: 181,
      });

      expect(coordinates.latitude).toBe(91);
      expect(coordinates.longitude).toBe(181);
      expect(coordinates.notification.hasErrors()).toBeTruthy();
      expect(coordinates.notification.toJSON()).toContainEqual({
        coordinates: [ErrorCode.INVALID_COORDINATES],
      });
    });

    it('should add error when only latitude is invalid', () => {
      const coordinates = new Coordinates({
        latitude: 100,
        longitude: 45,
      });

      expect(coordinates.latitude).toBe(100);
      expect(coordinates.longitude).toBe(45);
      expect(coordinates.notification.hasErrors()).toBeTruthy();
      expect(coordinates.notification.toJSON()).toContainEqual({
        coordinates: [ErrorCode.INVALID_COORDINATES],
      });
    });

    it('should add error when only longitude is invalid', () => {
      const coordinates = new Coordinates({
        latitude: 45,
        longitude: 200,
      });

      expect(coordinates.latitude).toBe(45);
      expect(coordinates.longitude).toBe(200);
      expect(coordinates.notification.hasErrors()).toBeTruthy();
      expect(coordinates.notification.toJSON()).toContainEqual({
        coordinates: [ErrorCode.INVALID_COORDINATES],
      });
    });
  });

  describe('Properties', () => {
    it('should store latitude and longitude correctly', () => {
      const latitude = -23.5505;
      const longitude = -46.6333;

      const coordinates = new Coordinates({ latitude, longitude });

      expect(coordinates.latitude).toBe(latitude);
      expect(coordinates.longitude).toBe(longitude);
    });

    it('should accept decimal values for latitude and longitude', () => {
      const coordinates = new Coordinates({
        latitude: 45.5017,
        longitude: -73.5673,
      });

      expect(coordinates.latitude).toBe(45.5017);
      expect(coordinates.longitude).toBe(-73.5673);
      expect(coordinates.notification.hasErrors()).toBeFalsy();
    });
  });
});
