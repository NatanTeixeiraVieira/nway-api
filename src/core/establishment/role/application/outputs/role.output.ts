import {
  Role,
  RoleAudit,
  RoleProps,
} from '@/core/establishment/role/domain/entities/role.aggregate';
import { OutputMapper } from '@/shared/application/outputs/output-mapper';
import { EntityProps } from '@/shared/domain/entities/entity';

export type RoleOutput = RoleProps & EntityProps<RoleAudit>;

export class RoleOutputMapper extends OutputMapper<Role, RoleOutput> {}
