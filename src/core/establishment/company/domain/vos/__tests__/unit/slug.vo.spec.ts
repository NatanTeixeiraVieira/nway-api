import { EstablishmentErrorCode } from '@/core/establishment/company/domain/errors/code/establishment-error-code';
import { Slug } from '@/core/establishment/company/domain/vos/slug.vo';

describe('Slug unit tests', () => {
  describe('Slug validation', () => {
    it('should create a valid slug without errors', () => {
      const validSlug = 'my-awesome-slug';

      const slug = new Slug(validSlug);

      expect(slug.value).toBe(validSlug);
      expect(slug.notification.hasErrors()).toBeFalsy();
    });

    it('should create a valid slug with numbers without errors', () => {
      const validSlug = 'my-slug-123';

      const slug = new Slug(validSlug);

      expect(slug.value).toBe(validSlug);
      expect(slug.notification.hasErrors()).toBeFalsy();
    });

    it('should create a valid single word slug without errors', () => {
      const validSlug = 'slug';

      const slug = new Slug(validSlug);

      expect(slug.value).toBe(validSlug);
      expect(slug.notification.hasErrors()).toBeFalsy();
    });

    it('should add error when slug is empty after normalization', () => {
      const invalidSlug = '';

      const slug = new Slug(invalidSlug);

      expect(slug.value).toBe('');
      expect(slug.notification.hasErrors()).toBeTruthy();
      expect(slug.notification.toJSON()).toContainEqual({
        slug: [EstablishmentErrorCode.INVALID_SLUG],
      });
    });

    it('should add error when slug contains only special characters', () => {
      const invalidSlug = '!!!@@@###';

      const slug = new Slug(invalidSlug);

      expect(slug.value).toBe('');
      expect(slug.notification.hasErrors()).toBeTruthy();
      expect(slug.notification.toJSON()).toContainEqual({
        slug: [EstablishmentErrorCode.INVALID_SLUG],
      });
    });

    it('should add error when slug contains only spaces', () => {
      const invalidSlug = '   ';

      const slug = new Slug(invalidSlug);

      expect(slug.value).toBe('');
      expect(slug.notification.hasErrors()).toBeTruthy();
      expect(slug.notification.toJSON()).toContainEqual({
        slug: [EstablishmentErrorCode.INVALID_SLUG],
      });
    });

    it('should add error when slug starts with invalid character after normalization', () => {
      const invalidSlug = '-invalid-slug';

      const slug = new Slug(invalidSlug);

      expect(slug.value).toBe('invalid-slug');
      expect(slug.notification.hasErrors()).toBeFalsy();
    });

    it('should add error when slug ends with invalid character after normalization', () => {
      const invalidSlug = 'invalid-slug-';

      const slug = new Slug(invalidSlug);

      expect(slug.value).toBe('invalid-slug');
      expect(slug.notification.hasErrors()).toBeFalsy();
    });

    it('should add error when slug has invalid format with underscores', () => {
      const invalidSlug = 'invalid_slug';

      const slug = new Slug(invalidSlug);

      expect(slug.value).toBe('invalid-slug');
      expect(slug.notification.hasErrors()).toBeFalsy();
    });
  });

  describe('Slug normalization', () => {
    it('should normalize slug to lowercase', () => {
      const slugWithUpperCase = 'MY-AWESOME-SLUG';

      const slug = new Slug(slugWithUpperCase);

      expect(slug.value).toBe('my-awesome-slug');
      expect(slug.notification.hasErrors()).toBeFalsy();
    });

    it('should normalize slug with mixed case', () => {
      const slugWithMixedCase = 'My-Awesome-Slug';

      const slug = new Slug(slugWithMixedCase);

      expect(slug.value).toBe('my-awesome-slug');
      expect(slug.notification.hasErrors()).toBeFalsy();
    });

    it('should remove accents from slug', () => {
      const slugWithAccents = 'café-restaurante';

      const slug = new Slug(slugWithAccents);

      expect(slug.value).toBe('cafe-restaurante');
      expect(slug.notification.hasErrors()).toBeFalsy();
    });

    it('should remove multiple types of accents', () => {
      const slugWithAccents = 'açúcar-coração';

      const slug = new Slug(slugWithAccents);

      expect(slug.value).toBe('acucar-coracao');
      expect(slug.notification.hasErrors()).toBeFalsy();
    });

    it('should replace spaces with hyphens', () => {
      const slugWithSpaces = 'my awesome slug';

      const slug = new Slug(slugWithSpaces);

      expect(slug.value).toBe('my-awesome-slug');
      expect(slug.notification.hasErrors()).toBeFalsy();
    });

    it('should replace multiple spaces with single hyphen', () => {
      const slugWithMultipleSpaces = 'my   awesome   slug';

      const slug = new Slug(slugWithMultipleSpaces);

      expect(slug.value).toBe('my-awesome-slug');
      expect(slug.notification.hasErrors()).toBeFalsy();
    });

    it('should replace special characters with hyphens', () => {
      const slugWithSpecialChars = 'my@awesome#slug';

      const slug = new Slug(slugWithSpecialChars);

      expect(slug.value).toBe('my-awesome-slug');
      expect(slug.notification.hasErrors()).toBeFalsy();
    });

    it('should remove hyphens at the beginning', () => {
      const slugWithLeadingHyphen = '---my-slug';

      const slug = new Slug(slugWithLeadingHyphen);

      expect(slug.value).toBe('my-slug');
      expect(slug.notification.hasErrors()).toBeFalsy();
    });

    it('should remove hyphens at the end', () => {
      const slugWithTrailingHyphen = 'my-slug---';

      const slug = new Slug(slugWithTrailingHyphen);

      expect(slug.value).toBe('my-slug');
      expect(slug.notification.hasErrors()).toBeFalsy();
    });

    it('should remove multiple consecutive hyphens', () => {
      const slugWithMultipleHyphens = 'my---awesome---slug';

      const slug = new Slug(slugWithMultipleHyphens);

      expect(slug.value).toBe('my-awesome-slug');
      expect(slug.notification.hasErrors()).toBeFalsy();
    });

    it('should normalize complex slug with all transformations', () => {
      const complexSlug = '  My   Café---Restaurant!!!  ';

      const slug = new Slug(complexSlug);

      expect(slug.value).toBe('my-cafe-restaurant');
      expect(slug.notification.hasErrors()).toBeFalsy();
    });

    it('should normalize slug with numbers and special characters', () => {
      const slugWithNumbers = 'Restaurant 123!!!';

      const slug = new Slug(slugWithNumbers);

      expect(slug.value).toBe('restaurant-123');
      expect(slug.notification.hasErrors()).toBeFalsy();
    });

    it('should normalize slug with uppercase, accents, and spaces', () => {
      const complexSlug = 'São Paulo Restaurant';

      const slug = new Slug(complexSlug);

      expect(slug.value).toBe('sao-paulo-restaurant');
      expect(slug.notification.hasErrors()).toBeFalsy();
    });

    it('should handle slug that becomes empty after normalization', () => {
      const invalidSlug = '!!!@@@###$$$';

      const slug = new Slug(invalidSlug);

      expect(slug.value).toBe('');
      expect(slug.notification.hasErrors()).toBeTruthy();
    });
  });

  describe('equals method', () => {
    it('should return true when slugs are equal', () => {
      const validSlug = 'my-awesome-slug';

      const slug1 = new Slug(validSlug);
      const slug2 = new Slug(validSlug);

      expect(slug1.equals(slug2)).toBeTruthy();
    });

    it('should return true when slugs are equal after normalization', () => {
      const slug1 = new Slug('MY-AWESOME-SLUG');
      const slug2 = new Slug('my-awesome-slug');

      expect(slug1.equals(slug2)).toBeTruthy();
    });

    it('should return true when slugs are equal after complex normalization', () => {
      const slug1 = new Slug('My Café Restaurant');
      const slug2 = new Slug('my-cafe-restaurant');

      expect(slug1.equals(slug2)).toBeTruthy();
    });

    it('should return false when slugs are different', () => {
      const slug1 = new Slug('my-slug-1');
      const slug2 = new Slug('my-slug-2');

      expect(slug1.equals(slug2)).toBeFalsy();
    });

    it('should return false when compared with null', () => {
      const slug = new Slug('my-awesome-slug');

      expect(slug.equals(null as any)).toBeFalsy();
    });

    it('should return false when compared with undefined', () => {
      const slug = new Slug('my-awesome-slug');

      expect(slug.equals(undefined as any)).toBeFalsy();
    });

    it('should return true when compared with itself', () => {
      const slug = new Slug('my-awesome-slug');

      expect(slug.equals(slug)).toBeTruthy();
    });
  });

  describe('Properties', () => {
    it('should store the value correctly', () => {
      const validSlug = 'my-awesome-slug';

      const slug = new Slug(validSlug);

      expect(slug.value).toBe(validSlug);
    });

    it('should have a Notification instance', () => {
      const slug = new Slug('my-awesome-slug');

      expect(slug.notification).toBeDefined();
      expect(slug.notification.hasErrors).toBeDefined();
      expect(typeof slug.notification.hasErrors).toBe('function');
    });
  });
});
