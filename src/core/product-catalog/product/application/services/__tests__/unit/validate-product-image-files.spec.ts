import { validateProductImageFiles } from '@/core/product-catalog/product/application/services/validate-product-image-files';
import { PRODUCT_IMAGE_MAX_SIZE } from '@/core/product-catalog/product/domain/vos/image.vo';
import { BadRequestError } from '@/shared/application/errors/bad-request-error';
import { FileInput } from '@/shared/application/inputs/file';

describe('validateProductImageFiles unit tests', () => {
  const makeFile = (overrides?: Partial<FileInput>): FileInput => ({
    buffer: Buffer.from('fake-image-content'),
    filename: 'photo.png',
    extension: '.png',
    ...overrides,
  });

  it('should not throw for a null image list', () => {
    expect(() => validateProductImageFiles(null)).not.toThrow();
  });

  it('should not throw for valid image files', () => {
    expect(() =>
      validateProductImageFiles([makeFile({ extension: '.jpg' })]),
    ).not.toThrow();
  });

  it('should reject a disallowed file extension', () => {
    expect(() =>
      validateProductImageFiles([makeFile({ extension: '.gif' })]),
    ).toThrow(BadRequestError);
  });

  it('should reject a file larger than the max allowed size', () => {
    const oversizedBuffer = Buffer.alloc(PRODUCT_IMAGE_MAX_SIZE + 1);

    expect(() =>
      validateProductImageFiles([makeFile({ buffer: oversizedBuffer })]),
    ).toThrow(BadRequestError);
  });
});
