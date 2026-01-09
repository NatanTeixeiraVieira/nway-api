import { EstablishmentErrorCode } from '@/core/establishment/company/domain/errors/code/establishment-error-code';
import {
  ALLOWED_FONTS,
  Font,
} from '@/core/establishment/company/domain/vos/font.vo';

describe('Font unit tests', () => {
  describe('constructor', () => {
    it('should create a Font with valid name and size', () => {
      const font = new Font({ name: 'Arial', size: 16 });

      expect(font.name).toBe('Arial');
      expect(font.size).toBe(16);
      expect(font.notification.hasErrors()).toBeFalsy();
    });

    it('should create a Font with minimum valid size (12)', () => {
      const font = new Font({ name: 'Inter', size: 12 });

      expect(font.name).toBe('Inter');
      expect(font.size).toBe(12);
      expect(font.notification.hasErrors()).toBeFalsy();
    });

    it('should create a Font with maximum valid size (72)', () => {
      const font = new Font({ name: 'Roboto', size: 72 });

      expect(font.name).toBe('Roboto');
      expect(font.size).toBe(72);
      expect(font.notification.hasErrors()).toBeFalsy();
    });

    it('should create a Font with all allowed font names', () => {
      ALLOWED_FONTS.forEach((fontName) => {
        const font = new Font({ name: fontName, size: 16 });
        expect(font.name).toBe(fontName);
        expect(font.notification.hasErrors()).toBeFalsy();
      });
    });
  });

  describe('validation - invalid font name', () => {
    it('should add error when font name is not in allowed list', () => {
      const font = new Font({ name: 'Helvetica', size: 16 });

      expect(font.notification.hasErrors()).toBeTruthy();
      expect(font.notification.errors.get('font')).toContain(
        EstablishmentErrorCode.INVALID_FONT,
      );
    });

    it('should add error for custom font name', () => {
      const font = new Font({ name: 'MyCustomFont', size: 16 });

      expect(font.notification.hasErrors()).toBeTruthy();
      expect(font.notification.errors.get('font')).toContain(
        EstablishmentErrorCode.INVALID_FONT,
      );
    });

    it('should add error for empty font name', () => {
      const font = new Font({ name: '', size: 16 });

      expect(font.notification.hasErrors()).toBeTruthy();
      expect(font.notification.errors.get('font')).toContain(
        EstablishmentErrorCode.INVALID_FONT,
      );
    });

    it('should add error for font name with different case', () => {
      const font = new Font({ name: 'arial', size: 16 });

      expect(font.notification.hasErrors()).toBeTruthy();
      expect(font.notification.errors.get('font')).toContain(
        EstablishmentErrorCode.INVALID_FONT,
      );
    });

    it('should add error for font name with extra spaces', () => {
      const font = new Font({ name: ' Arial ', size: 16 });

      expect(font.notification.hasErrors()).toBeTruthy();
      expect(font.notification.errors.get('font')).toContain(
        EstablishmentErrorCode.INVALID_FONT,
      );
    });
  });

  describe('validation - size too small', () => {
    it('should add error when size is less than 12', () => {
      const font = new Font({ name: 'Arial', size: 11 });

      expect(font.notification.hasErrors()).toBeTruthy();
      expect(font.notification.errors.get('font')).toContain(
        EstablishmentErrorCode.FONT_SIZE_TOO_SMALL,
      );
    });

    it('should add error when size is 0', () => {
      const font = new Font({ name: 'Arial', size: 0 });

      expect(font.notification.hasErrors()).toBeTruthy();
      expect(font.notification.errors.get('font')).toContain(
        EstablishmentErrorCode.FONT_SIZE_TOO_SMALL,
      );
    });

    it('should add error when size is negative', () => {
      const font = new Font({ name: 'Arial', size: -5 });

      expect(font.notification.hasErrors()).toBeTruthy();
      expect(font.notification.errors.get('font')).toContain(
        EstablishmentErrorCode.FONT_SIZE_TOO_SMALL,
      );
    });
  });

  describe('validation - size too large', () => {
    it('should add error when size is greater than 72', () => {
      const font = new Font({ name: 'Arial', size: 73 });

      expect(font.notification.hasErrors()).toBeTruthy();
      expect(font.notification.errors.get('font')).toContain(
        EstablishmentErrorCode.FONT_SIZE_TOO_LARGE,
      );
    });

    it('should add error when size is 100', () => {
      const font = new Font({ name: 'Arial', size: 100 });

      expect(font.notification.hasErrors()).toBeTruthy();
      expect(font.notification.errors.get('font')).toContain(
        EstablishmentErrorCode.FONT_SIZE_TOO_LARGE,
      );
    });
  });

  describe('validation - multiple errors', () => {
    it('should add both errors when font name is invalid and size is too small', () => {
      const font = new Font({ name: 'InvalidFont', size: 8 });

      expect(font.notification.hasErrors()).toBeTruthy();
      const errors = font.notification.errors.get('font') as string[];
      expect(errors).toContain(EstablishmentErrorCode.INVALID_FONT);
      expect(errors).toContain(EstablishmentErrorCode.FONT_SIZE_TOO_SMALL);
    });

    it('should add both errors when font name is invalid and size is too large', () => {
      const font = new Font({ name: 'InvalidFont', size: 80 });

      expect(font.notification.hasErrors()).toBeTruthy();
      const errors = font.notification.errors.get('font') as string[];
      expect(errors).toContain(EstablishmentErrorCode.INVALID_FONT);
      expect(errors).toContain(EstablishmentErrorCode.FONT_SIZE_TOO_LARGE);
    });
  });

  describe('equals', () => {
    it('should return true when comparing two equal fonts', () => {
      const font1 = new Font({ name: 'Arial', size: 16 });
      const font2 = new Font({ name: 'Arial', size: 16 });

      expect(font1.equals(font2)).toBeTruthy();
    });

    it('should return false when comparing fonts with different names', () => {
      const font1 = new Font({ name: 'Arial', size: 16 });
      const font2 = new Font({ name: 'Roboto', size: 16 });

      expect(font1.equals(font2)).toBeFalsy();
    });

    it('should return false when comparing fonts with different sizes', () => {
      const font1 = new Font({ name: 'Arial', size: 16 });
      const font2 = new Font({ name: 'Arial', size: 20 });

      expect(font1.equals(font2)).toBeFalsy();
    });

    it('should return true when comparing same instance', () => {
      const font = new Font({ name: 'Arial', size: 16 });

      expect(font.equals(font)).toBeTruthy();
    });

    it('should return false when comparing with null', () => {
      const font = new Font({ name: 'Arial', size: 16 });

      expect(font.equals(null as any)).toBeFalsy();
    });
  });

  describe('edge cases', () => {
    it('should accept decimal sizes within valid range', () => {
      const font = new Font({ name: 'Arial', size: 16.5 });

      expect(font.size).toBe(16.5);
      expect(font.notification.hasErrors()).toBeFalsy();
    });

    it('should accept font name with spaces (Open Sans)', () => {
      const font = new Font({ name: 'Open Sans', size: 16 });

      expect(font.name).toBe('Open Sans');
      expect(font.notification.hasErrors()).toBeFalsy();
    });

    it('should handle boundary values correctly', () => {
      const font1 = new Font({ name: 'Arial', size: 12 });
      const font2 = new Font({ name: 'Arial', size: 72 });

      expect(font1.notification.hasErrors()).toBeFalsy();
      expect(font2.notification.hasErrors()).toBeFalsy();
    });
  });
});
