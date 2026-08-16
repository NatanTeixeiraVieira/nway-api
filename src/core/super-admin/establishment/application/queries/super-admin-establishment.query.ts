import {
  Pagination,
  PaginationParams,
} from '@/shared/application/outputs/pagination';
import { Id } from '@/shared/domain/vos/id.vo';

export type SuperAdminEstablishmentListItem = {
  id: string;
  name: string;
  email: string | null;
  cnpj: string;
  createdAt: Date;
  active: boolean;
  suspended: boolean;
  suspensionExpiresAt: Date | null;
  deactivated: boolean;
  reactivationPending: boolean;
};

export type SuperAdminEstablishmentDetail = SuperAdminEstablishmentListItem & {
  productsCount: number;
  ordersCount: number;
};

export type SearchEstablishmentsOptions = {
  search?: string;
};

export interface SuperAdminEstablishmentQuery {
  findAllPaginated(
    options: SearchEstablishmentsOptions,
    pagination: PaginationParams,
  ): Promise<Pagination<SuperAdminEstablishmentListItem>>;

  findDetailById(id: Id): Promise<SuperAdminEstablishmentDetail | null>;
}
