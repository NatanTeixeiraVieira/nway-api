import { CustomFieldOption } from '@/core/product-catalog/product/domain/entities/custom-field-option.entity';
import { Entity } from '@/shared/domain/entities/entity';

export const CUSTOM_FIELD_TYPES = ['text', 'radio'] as const;
export type CustomFieldType = (typeof CUSTOM_FIELD_TYPES)[number];

export type CustomFieldProps = {
  label: string;
  fieldType: CustomFieldType;
  required: boolean;
  displayOrder: number;
  options: CustomFieldOption[];
};

export interface CustomField extends CustomFieldProps {}

export class CustomField extends Entity<CustomFieldProps, null> {}
