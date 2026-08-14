import { Id } from '@/shared/domain/vos/id.vo';

export type FavoriteProductView = {
  id: string;
  active: boolean;
};

export interface FavoriteProductQuery {
  findById(productId: Id): Promise<FavoriteProductView | null>;
}
