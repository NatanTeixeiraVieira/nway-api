import {
  Role,
  RoleAdminName,
  RoleAudit,
  RoleProps,
} from '@/core/establishment/role/domain/entities/role.aggregate';
import {
  AdminRoleDataBuilder,
  RoleDataBuilder,
} from '@/core/establishment/role/domain/testing/helpers/role-data-builder';
import { Id } from '@/shared/domain/vos/id.vo';

describe('Role unit tests', () => {
  describe('constructor and validate', () => {
    it('should create a Role instance with valid props', () => {
      const props = RoleDataBuilder();
      const { id, ...propsWithoutId } = props.toJSON();

      const role = new Role({
        ...propsWithoutId,
        audit: props.audit,
      });

      expect(role).toBeInstanceOf(Role);
      expect(role.name).toBeDefined();
      expect(role.establishmentId).toBeDefined();
      expect(role.notification.hasErrors()).toBe(false);
    });

    it('should create an admin role without establishmentId', () => {
      const props = AdminRoleDataBuilder();
      const { id, ...propsWithoutId } = props.toJSON();

      const role = new Role({
        ...propsWithoutId,
        audit: props.audit,
      });

      expect(role).toBeInstanceOf(Role);
      expect(role.name).toBe(RoleAdminName);
      expect(role.establishmentId).toBeNull();
      expect(role.notification.hasErrors()).toBe(false);
    });
  });

  describe('validate', () => {
    it('should not add error when role has establishmentId and name is not admin', () => {
      const establishmentId = new Id();
      const role = new Role({
        establishmentId,
        name: 'Manager',
        description: 'Manager role',
      });

      expect(role.notification.hasErrors()).toBe(false);
    });

    it('should not add error when role is admin without establishmentId', () => {
      const role = new Role({
        establishmentId: null,
        name: RoleAdminName,
        description: 'Admin role',
      });

      expect(role.notification.hasErrors()).toBe(false);
    });

    it('should add error when role is not admin and establishmentId is null', () => {
      const role = new Role({
        establishmentId: null,
        name: 'Manager',
        description: 'Manager role',
      });

      expect(role.notification.hasErrors()).toBe(true);
    });

    it('should add error when role is not admin and establishmentId is undefined', () => {
      const role = new Role({
        establishmentId: undefined as any,
        name: 'Manager',
        description: 'Manager role',
      });

      expect(role.notification.hasErrors()).toBe(true);
    });

    it('should copy errors from establishmentId when it has errors', () => {
      const establishmentIdWithError = new Id();
      establishmentIdWithError.notification.addError('SOME_ERROR');

      const role = new Role({
        establishmentId: establishmentIdWithError,
        name: 'Manager',
        description: 'Manager role',
      });

      expect(role.notification.hasErrors()).toBe(true);
    });
  });

  describe('properties', () => {
    it('should expose role properties correctly', () => {
      const establishmentId = new Id();
      const props: RoleProps = {
        establishmentId,
        name: 'Custom Role',
        description: 'Custom description',
      };

      const role = new Role(props);

      expect(role.name).toBe(props.name);
      expect(role.description).toBe(props.description);
      expect(role.establishmentId).toBe(props.establishmentId);
    });

    it('should expose audit properties correctly', () => {
      const establishmentId = new Id();
      const mockAudit: RoleAudit = {
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-02'),
        deletedAt: null,
        createdBy: new Id(),
        updatedBy: new Id(),
        deletedBy: null,
      };

      const role = new Role({
        establishmentId,
        name: 'Manager',
        description: 'Manager role',
        audit: mockAudit,
      });

      expect(role.audit?.createdAt).toBe(mockAudit.createdAt);
      expect(role.audit?.updatedAt).toBe(mockAudit.updatedAt);
      expect(role.audit?.deletedAt).toBe(mockAudit.deletedAt);
      expect(role.audit?.createdBy).toBe(mockAudit.createdBy);
      expect(role.audit?.updatedBy).toBe(mockAudit.updatedBy);
      expect(role.audit?.deletedBy).toBe(mockAudit.deletedBy);
    });

    it('should have id property', () => {
      const props = RoleDataBuilder();
      const { id, ...propsWithoutId } = props.toJSON();
      const customId = 'custom-id-123';

      const role = new Role({
        ...propsWithoutId,
        id: customId,
        audit: props.audit,
      });

      expect(role.id.value).toBe(customId);
    });

    it('should have hasErrors method', () => {
      const props = RoleDataBuilder();
      const { id, ...propsWithoutId } = props.toJSON();

      const role = new Role({
        ...propsWithoutId,
        audit: props.audit,
      });

      expect(typeof role.hasErrors()).toBe('boolean');
      expect(role.hasErrors()).toBe(false);

      role.notification.addError('TEST_ERROR', 'name');
      expect(role.hasErrors()).toBe(true);
    });
  });

  describe('RoleDataBuilder', () => {
    it('should create a role with generated props', () => {
      const role = RoleDataBuilder();

      expect(role).toBeInstanceOf(Role);
      expect(role.name).toBeDefined();
      expect(typeof role.name).toBe('string');
      expect(role.description).toBeDefined();
      expect(typeof role.description).toBe('string');
      expect(role.establishmentId).toBeDefined();
      expect(role.notification.hasErrors()).toBe(false);
    });

    it('should create a role with custom props', () => {
      const customEstablishmentId = new Id();
      const role = RoleDataBuilder({
        name: 'Editor',
        description: 'Editor role',
        establishmentId: customEstablishmentId,
      });

      expect(role.name).toBe('Editor');
      expect(role.description).toBe('Editor role');
      expect(role.establishmentId).toBe(customEstablishmentId);
      expect(role.notification.hasErrors()).toBe(false);
    });

    it('should have audit properties', () => {
      const role = RoleDataBuilder();

      expect(role.audit).toBeDefined();
      expect(role.audit?.createdAt).toBeInstanceOf(Date);
      expect(role.audit?.updatedAt).toBeInstanceOf(Date);
      expect(role.audit?.deletedAt).toBeNull();
      expect(role.audit?.createdBy).toBeInstanceOf(Id);
      expect(role.audit?.updatedBy).toBeInstanceOf(Id);
      expect(role.audit?.deletedBy).toBeNull();
    });

    it('should copy errors from establishmentId when building with invalid Id', () => {
      const invalidEstablishmentId = new Id();
      invalidEstablishmentId.notification.addError('INVALID_ID');

      const role = RoleDataBuilder({
        establishmentId: invalidEstablishmentId,
      });

      expect(role.notification.hasErrors()).toBe(true);
    });
  });

  describe('AdminRoleDataBuilder', () => {
    it('should create an admin role with generated props', () => {
      const role = AdminRoleDataBuilder();

      expect(role).toBeInstanceOf(Role);
      expect(role.name).toBe(RoleAdminName);
      expect(role.description).toBeDefined();
      expect(typeof role.description).toBe('string');
      expect(role.establishmentId).toBeNull();
      expect(role.notification.hasErrors()).toBe(false);
    });

    it('should create an admin role with custom props', () => {
      const customDescription = 'Custom admin description';
      const role = AdminRoleDataBuilder({
        description: customDescription,
      });

      expect(role.name).toBe(RoleAdminName);
      expect(role.description).toBe(customDescription);
      expect(role.establishmentId).toBeNull();
      expect(role.notification.hasErrors()).toBe(false);
    });

    it('should have audit properties with null audit creators', () => {
      const role = AdminRoleDataBuilder();

      expect(role.audit).toBeDefined();
      expect(role.audit?.createdAt).toBeInstanceOf(Date);
      expect(role.audit?.updatedAt).toBeInstanceOf(Date);
      expect(role.audit?.deletedAt).toBeNull();
      expect(role.audit?.createdBy).toBeNull();
      expect(role.audit?.updatedBy).toBeNull();
      expect(role.audit?.deletedBy).toBeNull();
    });
  });

  describe('RoleAdminName constant', () => {
    it('should have correct admin role name', () => {
      expect(RoleAdminName).toBe('ESTABLISHMENT_ADMIN');
    });
  });
});
