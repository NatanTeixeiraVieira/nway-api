import {
  GetCartItemOutput,
  GetCartOutput,
} from '@/core/customer/cart/application/usecases/get-cart/get-cart.usecase';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class CartEstablishmentPresenter {
  @ApiProperty({ description: 'Establishment ID' })
  readonly id: string;

  @ApiProperty({ description: 'Establishment name' })
  readonly name: string;

  @ApiProperty({ description: 'Establishment slug' })
  readonly slug: string;

  constructor(establishment: { id: string; name: string; slug: string }) {
    this.id = establishment.id;
    this.name = establishment.name;
    this.slug = establishment.slug;
  }
}

class CartItemPresenter {
  @ApiProperty({ description: 'Product ID' })
  readonly productId: string;

  @ApiProperty({ description: 'Product name' })
  readonly name: string;

  @ApiPropertyOptional({
    description: 'Product main image URL',
    nullable: true,
  })
  readonly mainImageUrl: string | null;

  @ApiProperty({
    description: 'Current unit price (includes active promotion)',
  })
  readonly unitPrice: number;

  @ApiProperty({ description: 'Quantity in the cart' })
  readonly quantity: number;

  @ApiProperty({ description: 'unitPrice * quantity' })
  readonly subtotal: number;

  @ApiProperty({
    description: 'Whether the product is still active/purchasable',
  })
  readonly active: boolean;

  constructor(item: GetCartItemOutput) {
    this.productId = item.productId;
    this.name = item.name;
    this.mainImageUrl = item.mainImageUrl;
    this.unitPrice = item.unitPrice;
    this.quantity = item.quantity;
    this.subtotal = item.subtotal;
    this.active = item.active;
  }
}

export class CartPresenter {
  @ApiPropertyOptional({
    type: CartEstablishmentPresenter,
    nullable: true,
    description:
      'Establishment owning the cart items, null when the cart is empty',
  })
  readonly establishment: CartEstablishmentPresenter | null;

  @ApiProperty({ type: [CartItemPresenter] })
  readonly items: CartItemPresenter[];

  @ApiProperty({ description: 'Sum of item quantities' })
  readonly itemCount: number;

  @ApiProperty({ description: 'Sum of item subtotals' })
  readonly subtotal: number;

  constructor(output: GetCartOutput) {
    this.establishment = output.establishment
      ? new CartEstablishmentPresenter(output.establishment)
      : null;
    this.items = output.items.map((item) => new CartItemPresenter(item));
    this.itemCount = output.itemCount;
    this.subtotal = output.subtotal;
  }
}
