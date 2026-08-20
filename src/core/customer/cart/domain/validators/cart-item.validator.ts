import { CartItem } from '@/core/customer/cart/domain/entities/cart-item.aggregate';
import { CartItemErrorCode } from '@/core/customer/cart/domain/errors/code/cart-item-error-code';
import { MAX_ITEM_QUANTITY } from '@/shared/domain/constants/limits';
import {
  ClassValidatorFields,
  IsInt,
  Max,
  Min,
} from '@/shared/domain/validators/class-validator-fields';
import { Notification } from '@/shared/domain/validators/notification';

class CartItemRules {
  @IsInt()
  @Min(1)
  @Max(MAX_ITEM_QUANTITY)
  quantity: number;

  constructor(aggregate: CartItem) {
    Object.assign(this, aggregate);
  }
}

class CartItemValidator extends ClassValidatorFields {
  validate(notification: Notification, data: any, fields?: string[]): boolean {
    const newFields = fields?.length ? fields : undefined;

    this.validateAnswers(notification, data);

    return super.validate(notification, new CartItemRules(data), newFields);
  }

  private validateAnswers(notification: Notification, data: CartItem): void {
    for (const answer of data.answers) {
      if (!answer.answerText && !answer.answerOptionId) {
        notification.addError(CartItemErrorCode.INVALID_ANSWER, 'answers');
      }
    }
  }
}

export class CartItemValidatorFactory {
  static create() {
    return new CartItemValidator();
  }
}
