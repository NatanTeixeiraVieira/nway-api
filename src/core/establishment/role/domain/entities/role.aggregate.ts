import { RoleErrorCode } from '@/core/establishment/role/domain/errors/code/role-error-code';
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
};

export const RoleAdminName = 'ESTABLISHMENT_ADMIN';

export interface Role extends RoleProps {}

export class Role extends AggregateRoot<RoleProps, RoleAudit> {
  protected validate(): void {
    if (this.name !== RoleAdminName && !this.establishmentId) {
      this.notification.addError(RoleErrorCode.ESTABLISHMENT_ID_IS_REQUIRED);
    }

    this.copyErrors('establishmentId');
  }

  private copyErrors(key: NotifiableKeys<RoleProps>) {
    if (this[key]) {
      this.notification.copyErrors(this[key].notification);
    }
  }
}
