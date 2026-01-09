import { EstablishmentErrorCode } from '@/core/establishment/company/domain/errors/code/establishment-error-code';
import { Color } from '@/core/establishment/company/domain/vos/color.vo';

describe('Color unit tests', () => {
  describe('constructor', () => {
    it('should create a Color with valid hex color (6 digits)', () => {
      const color = new Color('#FF5733');

      expect(color.value).toBe('#FF5733');
      expect(color.notification.hasErrors()).toBeFalsy();
    });

    it('should create a Color with valid hex color (3 digits)', () => {
      const color = new Color('#F53');

      expect(color.value).toBe('#F53');
      expect(color.notification.hasErrors()).toBeFalsy();
    });

    it('should create a Color with black (#000000)', () => {
      const color = new Color('#000000');

      expect(color.value).toBe('#000000');
      expect(color.notification.hasErrors()).toBeFalsy();
    });

    it('should create a Color with white (#FFFFFF)', () => {
      const color = new Color('#FFFFFF');

      expect(color.value).toBe('#FFFFFF');
      expect(color.notification.hasErrors()).toBeFalsy();
    });
  });

  describe('normalize', () => {
    it('should normalize lowercase hex letters to uppercase', () => {
      const color = new Color('#ff5733');

      expect(color.value).toBe('#FF5733');
      expect(color.notification.hasErrors()).toBeFalsy();
    });

    it('should normalize mixed case hex letters to uppercase', () => {
      const color = new Color('#Ff5733');

      expect(color.value).toBe('#FF5733');
      expect(color.notification.hasErrors()).toBeFalsy();
    });

    it('should normalize 3-digit lowercase hex to uppercase', () => {
      const color = new Color('#abc');

      expect(color.value).toBe('#ABC');
      expect(color.notification.hasErrors()).toBeFalsy();
    });

    it('should keep uppercase values unchanged', () => {
      const color = new Color('#ABCDEF');

      expect(color.value).toBe('#ABCDEF');
      expect(color.notification.hasErrors()).toBeFalsy();
    });
  });

  describe('validation', () => {
    it('should add error when hex color does not start with #', () => {
      const color = new Color('FF5733');

      expect(color.notification.hasErrors()).toBeTruthy();
      expect(color.notification.errors.get('color')).toContain(
        EstablishmentErrorCode.INVALID_COLOR,
      );
    });

    it('should add error when hex color has invalid length (4 digits)', () => {
      const color = new Color('#FF57');

      expect(color.notification.hasErrors()).toBeTruthy();
      expect(color.notification.errors.get('color')).toContain(
        EstablishmentErrorCode.INVALID_COLOR,
      );
    });

    it('should add error when hex color has invalid length (5 digits)', () => {
      const color = new Color('#FF573');

      expect(color.notification.hasErrors()).toBeTruthy();
      expect(color.notification.errors.get('color')).toContain(
        EstablishmentErrorCode.INVALID_COLOR,
      );
    });

    it('should add error when hex color has invalid length (7 digits)', () => {
      const color = new Color('#FF57333');

      expect(color.notification.hasErrors()).toBeTruthy();
      expect(color.notification.errors.get('color')).toContain(
        EstablishmentErrorCode.INVALID_COLOR,
      );
    });

    it('should add error when hex color contains invalid characters (after normalization)', () => {
      const color = new Color('#GG5733');

      expect(color.notification.hasErrors()).toBeTruthy();
      expect(color.notification.errors.get('color')).toContain(
        EstablishmentErrorCode.INVALID_COLOR,
      );
    });

    it('should add error when hex color contains special characters', () => {
      const color = new Color('#FF@733');

      expect(color.notification.hasErrors()).toBeTruthy();
      expect(color.notification.errors.get('color')).toContain(
        EstablishmentErrorCode.INVALID_COLOR,
      );
    });

    it('should add error when value is empty string', () => {
      const color = new Color('');

      expect(color.notification.hasErrors()).toBeTruthy();
      expect(color.notification.errors.get('color')).toContain(
        EstablishmentErrorCode.INVALID_COLOR,
      );
    });

    it('should add error when value is only #', () => {
      const color = new Color('#');

      expect(color.notification.hasErrors()).toBeTruthy();
      expect(color.notification.errors.get('color')).toContain(
        EstablishmentErrorCode.INVALID_COLOR,
      );
    });

    it('should add error when hex color has spaces', () => {
      const color = new Color('#FF 5733');

      expect(color.notification.hasErrors()).toBeTruthy();
      expect(color.notification.errors.get('color')).toContain(
        EstablishmentErrorCode.INVALID_COLOR,
      );
    });

    it('should add error when value contains multiple # symbols', () => {
      const color = new Color('##FF5733');

      expect(color.notification.hasErrors()).toBeTruthy();
      expect(color.notification.errors.get('color')).toContain(
        EstablishmentErrorCode.INVALID_COLOR,
      );
    });

    it('should validate successfully after normalizing lowercase to uppercase', () => {
      const color = new Color('#gg5733');

      // GG não é válido mesmo após uppercase
      expect(color.notification.hasErrors()).toBeTruthy();
    });
  });

  describe('equals', () => {
    it('should return true when comparing two equal colors', () => {
      const color1 = new Color('#FF5733');
      const color2 = new Color('#FF5733');

      expect(color1.equals(color2)).toBeTruthy();
    });

    it('should return false when comparing two different colors', () => {
      const color1 = new Color('#FF5733');
      const color2 = new Color('#00FF00');

      expect(color1.equals(color2)).toBeFalsy();
    });

    it('should return true when comparing colors with different cases (normalized to same)', () => {
      const color1 = new Color('#FF5733');
      const color2 = new Color('#ff5733');
      const color3 = new Color('#Ff5733');

      expect(color1.equals(color2)).toBeTruthy();
      expect(color1.equals(color3)).toBeTruthy();
      expect(color2.equals(color3)).toBeTruthy();
    });

    it('should return true when comparing same instance', () => {
      const color = new Color('#FF5733');

      expect(color.equals(color)).toBeTruthy();
    });

    it('should return false when comparing with null', () => {
      const color = new Color('#FF5733');

      expect(color.equals(null as any)).toBeFalsy();
    });

    it('should return false when comparing with undefined', () => {
      const color = new Color('#FF5733');

      expect(color.equals(undefined as any)).toBeFalsy();
    });
  });

  describe('edge cases', () => {
    it('should handle numeric-only hex colors', () => {
      const color = new Color('#123456');

      expect(color.value).toBe('#123456');
      expect(color.notification.hasErrors()).toBeFalsy();
    });

    it('should handle letter-only hex colors', () => {
      const color = new Color('#ABCDEF');

      expect(color.value).toBe('#ABCDEF');
      expect(color.notification.hasErrors()).toBeFalsy();
    });

    it('should normalize lowercase letter-only hex colors', () => {
      const color = new Color('#abcdef');

      expect(color.value).toBe('#ABCDEF');
      expect(color.notification.hasErrors()).toBeFalsy();
    });

    it('should invalidate colors with leading/trailing spaces (no trim)', () => {
      const color = new Color(' #FF5733 ');

      expect(color.notification.hasErrors()).toBeTruthy();
      expect(color.notification.errors.get('color')).toContain(
        EstablishmentErrorCode.INVALID_COLOR,
      );
    });
  });
});
