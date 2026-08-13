import {
  Pagination,
  PaginationParams,
} from '@/shared/application/outputs/pagination';
import { Id } from '@/shared/domain/vos/id.vo';

export type FindStatusesPaginated = Pagination<{
  id: string;
  name: string;
  description: string;
  color: string;
  allowCancellation: boolean;
  isSystem: boolean;
  isFinal: boolean;
}>;

export interface StatusQuery {
  findStatusesByEstablishmentIdPaginated(
    establishmentId: Id,
    params: PaginationParams,
  ): Promise<FindStatusesPaginated>;
}
