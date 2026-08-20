import { RoleErrorCode } from '@/core/establishment/role/domain/errors/code/role-error-code';
import { Role as RoleMapper } from '@/shared/domain/auth/roles/roles';
import { AggregateRoot } from '@/shared/domain/entities/aggregate-root';
import { NotifiableKeys } from '@/shared/domain/validators/notification';
import { Id } from '@/shared/domain/vos/id.vo';

export type RoleAudit = {
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
  createdBy: Id | null;
  updatedBy: Id | null;
  deletedBy: Id | null;
};

export type RoleProps = {
  establishmentId: Id | null;
  name: string;
  description: string;
  functionalities: Id[];
};

type RoleCreateCommand = {
  establishmentId: Id | null;
  name: string;
  description: string;
  functionalities: Id[];
  createdBy: Id;
};

type RoleUpdateCommand = {
  name: string;
  description: string;
  functionalities: Id[];
  updatedBy: Id;
};

type RoleDeleteCommand = {
  deletedBy: Id;
};

export const RoleAdminName = RoleMapper.ESTABLISHMENT_ADMIN;

// Names that identify platform-level roles. Those live as global rows
// (establishmentId === null) and are resolved by name downstream — in the
// permission query and in AuthGuard's @Roles check — so a tenant must never
// be able to mint a role carrying one of them.
const RESERVED_ROLE_NAMES = new Set<string>(Object.values(RoleMapper));

const isReservedRoleName = (name: string): boolean =>
  RESERVED_ROLE_NAMES.has((name ?? '').trim().toUpperCase());

export interface Role extends RoleProps {}

export class Role extends AggregateRoot<RoleProps, RoleAudit> {
  static create(props: RoleCreateCommand) {
    return new Role({
      name: props.name,
      description: props.description,
      establishmentId: props.establishmentId,
      functionalities: props.functionalities,
      audit: {
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        createdBy: props.createdBy,
        updatedBy: props.createdBy,
        deletedBy: null,
      },
    });
  }

  update(props: RoleUpdateCommand) {
    this.props.name = props.name;
    this.props.description = props.description;
    this.props.functionalities = props.functionalities;
    this.props.audit!.updatedAt = new Date();
    this.props.audit!.updatedBy = props.updatedBy;
    this.validate();
  }

  delete(props: RoleDeleteCommand): void {
    this.props.audit!.deletedAt = new Date();
    this.props.audit!.deletedBy = props.deletedBy;
    this.validate();

    // TODO Add user validation on role delete
  }

  protected validate(): void {
    const reservedName = isReservedRoleName(this.name);

    if (!reservedName && !this.establishmentId) {
      this.notification.addError(RoleErrorCode.ESTABLISHMENT_ID_IS_REQUIRED);
    }

    // The rule lives here rather than in the DTO so it covers every creation
    // path, not just the HTTP one.
    if (reservedName && this.establishmentId) {
      this.notification.addError(RoleErrorCode.ROLE_NAME_RESERVED, 'name');
    }

    // TODO Add validator

    this.copyErrors('establishmentId');
  }

  private copyErrors(key: NotifiableKeys<RoleProps>) {
    if (this[key]) {
      this.notification.copyErrors(this[key].notification);
    }
  }
}
