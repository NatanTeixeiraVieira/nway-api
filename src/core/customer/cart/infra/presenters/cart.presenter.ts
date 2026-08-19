import {
  GetCartItemOutput,
  GetCartOutput,
} from '@/core/customer/cart/application/usecases/get-cart/get-cart.usecase';
import { CartItemCustomFieldView } from '@/core/customer/cart/application/queries/cart.query';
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

class CartItemCustomFieldOptionPresenter {
  @ApiProperty({ description: 'Option ID' })
  readonly id: string;

  @ApiProperty({ description: 'Option label' })
  readonly label: string;

  @ApiProperty({ description: 'Display order within the field' })
  readonly displayOrder: number;

  constructor(option: CartItemCustomFieldView['options'][number]) {
    this.id = option.id;
    this.label = option.label;
    this.displayOrder = option.displayOrder;
  }
}

class CartItemCustomFieldAnswerPresenter {
  @ApiPropertyOptional({ nullable: true })
  readonly answerText: string | null;

  @ApiPropertyOptional({ nullable: true })
  readonly answerOptionId: string | null;

  constructor(answer: NonNullable<CartItemCustomFieldView['currentAnswer']>) {
    this.answerText = answer.answerText;
    this.answerOptionId = answer.answerOptionId;
  }
}

class CartItemCustomFieldPresenter {
  @ApiProperty({ description: 'Custom field ID' })
  readonly id: string;

  @ApiProperty({ description: 'Custom field label' })
  readonly label: string;

  @ApiProperty({ description: 'Custom field type' })
  readonly fieldType: CartItemCustomFieldView['fieldType'];

  @ApiProperty({ description: 'Whether an answer is required to check out' })
  readonly required: boolean;

  @ApiProperty({ description: 'Display order within the product' })
  readonly displayOrder: number;

  @ApiProperty({ type: [CartItemCustomFieldOptionPresenter] })
  readonly options: CartItemCustomFieldOptionPresenter[];

  @ApiPropertyOptional({
    type: CartItemCustomFieldAnswerPresenter,
    nullable: true,
    description: 'Answer already saved for this cart item, null when pending',
  })
  readonly currentAnswer: CartItemCustomFieldAnswerPresenter | null;

  constructor(field: CartItemCustomFieldView) {
    this.id = field.id;
    this.label = field.label;
    this.fieldType = field.fieldType;
    this.required = field.required;
    this.displayOrder = field.displayOrder;
    this.options = field.options.map(
      (option) => new CartItemCustomFieldOptionPresenter(option),
    );
    this.currentAnswer = field.currentAnswer
      ? new CartItemCustomFieldAnswerPresenter(field.currentAnswer)
      : null;
  }
}

class CartItemPresenter {
  @ApiProperty({ description: 'Cart item ID' })
  readonly id: string;

  @ApiProperty({ description: 'Product ID' })
  readonly productId: string;

  @ApiProperty({ description: 'Product name' })
  readonly name: string;

  @ApiPropertyOptional({
    description: 'Product main image URL',
    nullable: true,
  })
  readonly mainImageUrl: string | null;

  @ApiProperty({ description: 'Product original (non-discounted) price' })
  readonly originalPrice: number;

  @ApiProperty({
    description: 'Current unit price (includes active promotion)',
  })
  readonly unitPrice: number;

  @ApiPropertyOptional({
    description:
      'Discount percent of the currently active promotion, null when there is none',
    nullable: true,
  })
  readonly discountPercent: number | null;

  @ApiProperty({
    description:
      'Whether the original price should be displayed struck through. False when there is no active promotion or the merchant opted out of showing it',
  })
  readonly showOriginalPrice: boolean;

  @ApiProperty({ description: 'Quantity in the cart' })
  readonly quantity: number;

  @ApiProperty({ description: 'unitPrice * quantity' })
  readonly subtotal: number;

  @ApiProperty({
    description: 'Whether the product is still active/purchasable',
  })
  readonly active: boolean;

  @ApiProperty({ type: [CartItemCustomFieldPresenter] })
  readonly customFields: CartItemCustomFieldPresenter[];

  constructor(item: GetCartItemOutput) {
    this.id = item.id;
    this.productId = item.productId;
    this.name = item.name;
    this.mainImageUrl = item.mainImageUrl;
    this.originalPrice = item.originalPrice;
    this.unitPrice = item.unitPrice;
    this.discountPercent = item.discountPercent;
    this.showOriginalPrice = item.showOriginalPrice;
    this.quantity = item.quantity;
    this.subtotal = item.subtotal;
    this.active = item.active;
    this.customFields = item.customFields.map(
      (field) => new CartItemCustomFieldPresenter(field),
    );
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
