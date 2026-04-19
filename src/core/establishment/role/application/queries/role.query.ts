import {
  Pagination,
  PaginationParams,
} from '@/shared/application/outputs/pagination';
import { Id } from '@/shared/domain/vos/id.vo';

type FindRoles = {
  id: string;
  name: string;
  description: string;
  // collaboratorsCount: number;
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
  findPermissions(
    id: Id,
    establishmentId: Id,
  ): Promise<[RolePermissions[], number]>;
}
