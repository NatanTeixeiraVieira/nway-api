import { Entity } from '@/shared/domain/entities/entity';
import { Id } from '@/shared/domain/vos/id.vo';

export type CartItemAnswerProps = {
  customFieldId: Id;
  answerText: string | null;
  answerOptionId: Id | null;
};

export interface CartItemAnswer extends CartItemAnswerProps {}

export class CartItemAnswer extends Entity<CartItemAnswerProps, null> {}
