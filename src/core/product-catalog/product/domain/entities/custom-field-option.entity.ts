import { Entity } from '@/shared/domain/entities/entity';

export type CustomFieldOptionProps = {
  label: string;
  displayOrder: number;
};

export interface CustomFieldOption extends CustomFieldOptionProps {}

export class CustomFieldOption extends Entity<CustomFieldOptionProps, null> {}
