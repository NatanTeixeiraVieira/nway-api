import { ProductErrorCode } from '@/core/product-catalog/product/domain/errors/code/product-error-code';
import { ValueObject } from '@/shared/domain/vos/value-object';

const ALLOWED_PROMOTION_TYPES = ['percent', 'value'] as const;

export type PromotionType = (typeof ALLOWED_PROMOTION_TYPES)[number];

type PromotionProps = {
  type: PromotionType;
  value: number;
  showOriginal: boolean;
  startAt: Date;
  endAt: Date;
  active: boolean;
};

export class Promotion extends ValueObject {
  readonly type: PromotionType;
  readonly value: number;
  readonly showOriginal: boolean;
  readonly startAt: Date;
  readonly endAt: Date;
  readonly active: boolean;

  constructor(props: PromotionProps) {
    super();
    Object.assign(this, props);
    this.validate();
  }

  private validate() {
    if (!ALLOWED_PROMOTION_TYPES.includes(this.type)) {
      this.notification.addError(ProductErrorCode.INVALID_PROMOTION_TYPE);
    }

    if (this.value <= 0) {
      this.notification.addError(ProductErrorCode.INVALID_PROMOTION_VALUE);
    }

    if (this.type === 'percent' && this.value > 100) {
      this.notification.addError(ProductErrorCode.INVALID_PROMOTION_VALUE);
    }

    if (this.endAt <= this.startAt) {
      this.notification.addError(ProductErrorCode.INVALID_PROMOTION_DATE_RANGE);
    }
  }
}
