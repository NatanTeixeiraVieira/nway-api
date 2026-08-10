import { CartDeliveryQuote } from '@/core/customer/cart/application/services/cart-delivery-quote.service';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CartDeliveryQuotePresenter {
  @ApiProperty({
    description:
      'Whether a delivery price tier covers the customer default address',
  })
  readonly available: boolean;

  @ApiPropertyOptional({
    description: 'Delivery price, when available',
    nullable: true,
  })
  readonly price: number | null;

  constructor(output: CartDeliveryQuote) {
    this.available = output.available;
    this.price = output.price;
  }
}
