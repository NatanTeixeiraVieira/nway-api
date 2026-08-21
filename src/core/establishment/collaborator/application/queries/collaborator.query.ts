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

/**
 * Everything AuthGuard needs about a collaborator, in the shape it needs it.
 * Deliberately a projection: hydrating the Collaborator and Establishment
 * aggregates to answer "is this session valid" cost four sequential queries
 * per authenticated request, two of them re-fetching rows the first query had
 * already joined in and thrown away.
 */
export type CollaboratorAuthContext = {
  id: string;
  establishmentId: string;
  roleId: string;
  roleName: string;
  /** True when the role is the global (platform) admin row. */
  isGlobalAdminRole: boolean;
  isEnabled: boolean;
};

export interface CollaboratorQuery {
  findAuthContextByEmail(
    email: string,
  ): Promise<CollaboratorAuthContext | null>;
  findAllCollaboratorsByEstablishmentId(
    establishmentId: Id,
    params: PaginationParams,
  ): Promise<FindCollaboratorsPaginated>;
}
