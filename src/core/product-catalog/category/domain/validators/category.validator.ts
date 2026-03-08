import { Category } from '@/core/product-catalog/category/domain/entities/category.aggregate';
import { ClassValidatorFields } from '@/shared/domain/validators/class-validator-fields';
import { Notification } from '@/shared/domain/validators/notification';
import { IsOptional, Min } from 'class-validator';

export class CategoryRules {
  name: string;

  @Min(1)
  @IsOptional()
  position: number | null;

  constructor(aggregate: Category) {
    Object.assign(this, aggregate);
  }
}

export class CategoryValidator extends ClassValidatorFields {
  validate(notification: Notification, data: any, fields?: string[]): boolean {
    const newFields = fields?.length ? fields : undefined;

    return super.validate(notification, new CategoryRules(data), newFields);
  }
}

export class CategoryValidatorFactory {
  static create() {
    return new CategoryValidator();
  }
}
