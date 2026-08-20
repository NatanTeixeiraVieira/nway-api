import { EstablishmentErrorCode } from '@/core/establishment/company/domain/errors/code/establishment-error-code';
import { Slug } from '@/core/establishment/company/domain/vos/slug.vo';

describe('Slug VO unit tests', () => {
  it('should lowercase and strip diacritics into a kebab-case slug', () => {
    const slug = new Slug('Café São Paulo');

    expect(slug.value).toBe('cafe-sao-paulo');
    expect(slug.notification.hasErrors()).toBe(false);
  });

  it('should collapse repeated separators and trim leading/trailing dashes', () => {
    const slug = new Slug('  --My   Establishment!!--  ');

    expect(slug.value).toBe('my-establishment');
    expect(slug.notification.hasErrors()).toBe(false);
  });

  it('should normalize two visually different inputs to the same slug value', () => {
    const accented = new Slug('São Paulo Café');
    const plain = new Slug('Sao Paulo Cafe');

    expect(accented.value).toBe(plain.value);
  });

  it('should reject an input that normalizes to an empty string', () => {
    const slug = new Slug('---!!!---');

    expect(slug.notification.hasErrors()).toBe(true);
    expect(slug.notification.toJSON()).toContainEqual({
      slug: [EstablishmentErrorCode.INVALID_SLUG],
    });
  });

  it('should reject a slug that collides with a frontend routing segment', () => {
    for (const reserved of ['establishment', 'customer', 'super-admin']) {
      const slug = new Slug(reserved);

      expect(slug.notification.toJSON()).toContainEqual({
        slug: [EstablishmentErrorCode.RESERVED_SLUG],
      });
    }
  });

  it('should allow a slug that merely starts with a reserved word', () => {
    const slug = new Slug('establishment-do-joao');

    expect(slug.notification.hasErrors()).toBe(false);
    expect(slug.value).toBe('establishment-do-joao');
  });
});
