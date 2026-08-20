import { RoleErrorCode } from '@/core/establishment/role/domain/errors/code/role-error-code';
import {
  Role,
  RoleAdminName,
} from '@/core/establishment/role/domain/entities/role.aggregate';
import {
  AdminRoleDataBuilder,
  RoleDataBuilder,
} from '@/core/establishment/role/domain/testing/helpers/role-data-builder';
import { Id } from '@/shared/domain/vos/id.vo';

describe('Role aggregate unit tests', () => {
  describe('tenant-scope invariant', () => {
    it('should require an establishmentId for any role that is not the system admin role', () => {
      const role = Role.create({
        establishmentId: null,
        name: 'Cashier',
        description: 'Handles checkout',
        functionalities: [],
        createdBy: Id.ensure(),
      });

      expect(role.hasErrors()).toBe(true);
      expect(role.notification.toJSON()).toContain(
        RoleErrorCode.ESTABLISHMENT_ID_IS_REQUIRED,
      );
    });

    it('should allow the system admin role to exist without an establishmentId', () => {
      const role = Role.create({
        establishmentId: null,
        name: RoleAdminName,
        description: 'System administrator',
        functionalities: [],
        createdBy: Id.ensure(),
      });

      expect(role.hasErrors()).toBe(false);
    });

    it('should allow a tenant-scoped role when an establishmentId is provided', () => {
      const role = Role.create({
        establishmentId: Id.ensure(),
        name: 'Cashier',
        description: 'Handles checkout',
        functionalities: [],
        createdBy: Id.ensure(),
      });

      expect(role.hasErrors()).toBe(false);
    });

    it('should re-validate the invariant on update, rejecting a rename off the admin role without an establishmentId', () => {
      const role = AdminRoleDataBuilder();

      role.update({
        name: 'Renamed away from admin',
        description: role.description,
        functionalities: role.functionalities,
        updatedBy: Id.ensure(),
      });

      expect(role.hasErrors()).toBe(true);
    });

    it('should stay valid when a tenant-scoped role is updated without touching its establishmentId', () => {
      const role = RoleDataBuilder();

      role.update({
        name: 'Cashier renamed',
        description: role.description,
        functionalities: role.functionalities,
        updatedBy: Id.ensure(),
      });

      expect(role.hasErrors()).toBe(false);
    });
  });

  describe('reserved role names', () => {
    it('should reject a tenant-scoped role that claims the system admin name', () => {
      const role = Role.create({
        establishmentId: Id.ensure(),
        name: RoleAdminName,
        description: 'Trying to inherit every functionality',
        functionalities: [],
        createdBy: Id.ensure(),
      });

      expect(role.hasErrors()).toBe(true);
      expect(role.notification.toJSON()).toContainEqual({
        name: [RoleErrorCode.ROLE_NAME_RESERVED],
      });
    });

    it('should reject the system admin name regardless of case and surrounding whitespace', () => {
      const role = Role.create({
        establishmentId: Id.ensure(),
        name: '  establishment_admin  ',
        description: 'Trying to inherit every functionality',
        functionalities: [],
        createdBy: Id.ensure(),
      });

      expect(role.hasErrors()).toBe(true);
      expect(role.notification.toJSON()).toContainEqual({
        name: [RoleErrorCode.ROLE_NAME_RESERVED],
      });
    });

    it('should reject renaming an existing tenant-scoped role onto the system admin name', () => {
      const role = RoleDataBuilder();

      role.update({
        name: RoleAdminName,
        description: role.description,
        functionalities: role.functionalities,
        updatedBy: Id.ensure(),
      });

      expect(role.hasErrors()).toBe(true);
      expect(role.notification.toJSON()).toContainEqual({
        name: [RoleErrorCode.ROLE_NAME_RESERVED],
      });
    });
  });
});
