import {
  Pagination,
  PaginationParams,
} from '@/shared/application/outputs/pagination';
import { Id } from '@/shared/domain/vos/id.vo';

type FindRoles = {
  id: string;
  name: string;
  description: string;
  collaboratorsCount: number;
  functionalities: {
    id: string;
    name: string;
  }[];
};

export type RolePermissions = {
  code: string;
};

export type FindRolesPaginated = Pagination<FindRoles>;

export interface RoleQuery {
  findAllRolesByEstablishmentId(
    establishmentId: Id,
    params: PaginationParams,
  ): Promise<FindRolesPaginated>;
  hasCollaborators(id: Id, establishmentId: Id): Promise<boolean>;
  /**
   * `isGlobalAdminRole` is decided by the caller, which already knows it from
   * the auth projection - this used to re-query the role just to find out.
   * Passing `false` for an admin role yields its (empty) explicit
   * functionality rows, so a mistake here fails closed.
   */
  findPermissions(
    id: Id,
    establishmentId: Id,
    isGlobalAdminRole: boolean,
  ): Promise<[RolePermissions[], number]>;
}
