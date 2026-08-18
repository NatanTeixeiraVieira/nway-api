import { Entity } from '@/shared/domain/entities/entity';

export type OrderItemAnswerProps = {
  fieldLabel: string;
  answerValue: string;
};

export interface OrderItemAnswer extends OrderItemAnswerProps {}

export class OrderItemAnswer extends Entity<OrderItemAnswerProps, null> {}
