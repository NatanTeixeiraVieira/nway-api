import {
  Pagination,
  PaginationParams,
} from '@/shared/application/outputs/pagination';
import { Id } from '@/shared/domain/vos/id.vo';

type FindCollaborators = {
  id: string;
  name: string;
  email: string;
  role: {
    id: string;
    name: string;
  };
  active: boolean;
};

export type FindCollaboratorsPaginated = Pagination<FindCollaborators>;

export interface CollaboratorQuery {
  findAllCollaboratorsByEstablishmentId(
    establishmentId: Id,
    params: PaginationParams,
  ): Promise<FindCollaboratorsPaginated>;
}
