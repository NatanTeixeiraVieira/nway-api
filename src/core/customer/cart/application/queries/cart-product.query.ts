import { Id } from '@/shared/domain/vos/id.vo';

export type CartProductView = {
  id: string;
  establishmentId: string;
  active: boolean;
};

export interface CartProductQuery {
  findById(productId: Id): Promise<CartProductView | null>;
}
