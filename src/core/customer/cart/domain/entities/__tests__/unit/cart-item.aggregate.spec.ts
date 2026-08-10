import { CartItemDataBuilder } from '@/core/customer/cart/domain/testing/helpers/cart-item-data-builder';

describe('CartItem unit tests', () => {
  it('should not go below quantity 1 when decreasing from 1', () => {
    const sut = CartItemDataBuilder({ quantity: 1 });

    sut.decreaseQuantity();

    expect(sut.quantity).toBe(1);
  });

  it('should decrease the quantity by 1 when above the floor', () => {
    const sut = CartItemDataBuilder({ quantity: 3 });

    sut.decreaseQuantity();

    expect(sut.quantity).toBe(2);
  });
});
