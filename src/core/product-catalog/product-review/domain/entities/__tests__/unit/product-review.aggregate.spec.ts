import { ProductReview } from '@/core/product-catalog/product-review/domain/entities/product-review.aggregate';
import { Id } from '@/shared/domain/vos/id.vo';

describe('ProductReview aggregate unit tests', () => {
  const customerId = Id.ensure();
  const productId = Id.ensure();

  it.each([0, 6, 3.5, -1])(
    'should reject a rating of %p as outside the 1-5 range',
    (rating) => {
      const review = ProductReview.create({ customerId, productId, rating });

      expect(review.hasErrors()).toBe(true);
    },
  );

  it.each([1, 2, 3, 4, 5])('should accept a rating of %p', (rating) => {
    const review = ProductReview.create({ customerId, productId, rating });

    expect(review.hasErrors()).toBe(false);
  });

  it('should reject an updated rating outside the 1-5 range', () => {
    const review = ProductReview.create({ customerId, productId, rating: 5 });

    review.updateRating(0);

    expect(review.hasErrors()).toBe(true);
  });
});
