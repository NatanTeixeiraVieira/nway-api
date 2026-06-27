import { Page } from '@/core/personalization/page/domain/entities/page.aggregate';
import { ClassValidatorFields } from '@/shared/domain/validators/class-validator-fields';
import { Notification } from '@/shared/domain/validators/notification';
import { IsOptional, Min } from 'class-validator';

export class PageRules {
  title: string;

  menuLabel: string;

  @Min(1)
  @IsOptional()
  menuPosition: number | null;

  @IsOptional()
  templateCode: string | null;

  isActive: boolean;

  constructor(aggregate: Page) {
    Object.assign(this, aggregate);
  }
}

export class PageValidator extends ClassValidatorFields {
  validate(notification: Notification, data: any, fields?: string[]): boolean {
    const newFields = fields?.length ? fields : undefined;

    return super.validate(notification, new PageRules(data), newFields);
  }
}

export class PageValidatorFactory {
  static create() {
    return new PageValidator();
  }
}
