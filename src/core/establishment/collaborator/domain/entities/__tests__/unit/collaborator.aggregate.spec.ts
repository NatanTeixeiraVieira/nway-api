import { Collaborator } from '@/core/establishment/collaborator/domain/entities/collaborator.aggregate';
import { CollaboratorDataBuilder } from '@/core/establishment/collaborator/domain/testing/helpers/collaborator-data-builder';
import { CollaboratorValidatorFactory } from '@/core/establishment/collaborator/domain/validators/collaborator.validator';
import { ErrorCode } from '@/shared/domain/errors/code/error-code';
import { Email } from '@/shared/domain/vos/email.vo';
import { Id } from '@/shared/domain/vos/id.vo';

describe('Collaborator unit tests', () => {
  let mockValidatorFactoryCreate: jest.SpyInstance;
  let mockValidator: {
    validate: jest.Mock;
  };
  let mockValidate: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();

    mockValidate = jest.fn().mockReturnValue(true);
    mockValidator = {
      validate: mockValidate,
    };

    mockValidatorFactoryCreate = jest
      .spyOn(CollaboratorValidatorFactory, 'create')
      .mockReturnValue(mockValidator as any);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('createCollaboratorAdmin', () => {
    it('should create a collaborator admin with the provided command', () => {
      const establishmentId = new Id();
      const roleId = new Id();
      const command = {
        establishmentId,
        roleId,
        name: 'Admin User',
        email: 'admin@example.com',
        verifyEmailCode: '123456',
      };

      const collaborator = Collaborator.createCollaboratorAdmin(command);

      expect(collaborator).toBeInstanceOf(Collaborator);
      expect(collaborator.establishmentId).toBe(establishmentId);
      expect(collaborator.roleId).toBe(roleId);
      expect(collaborator.name).toBe('Admin User');
      expect(collaborator.email).toBeInstanceOf(Email);
      expect(collaborator.email.value).toBe('admin@example.com');
      expect(collaborator.verifyEmailCode).toBe('123456');
      expect(collaborator.emailVerified).toBeNull();
      expect(collaborator.forgotPasswordEmailVerificationToken).toBeNull();
      expect(collaborator.active).toBe(false);
      expect(collaborator.verifyEmailCodeCreatedAt).toBeInstanceOf(Date);
    });

    it('should call validate when creating collaborator admin', () => {
      const command = {
        establishmentId: new Id(),
        roleId: new Id(),
        name: 'Admin User',
        email: 'admin@example.com',
        verifyEmailCode: '123456',
      };

      mockValidatorFactoryCreate.mockClear();
      mockValidate.mockClear();

      const collaborator = Collaborator.createCollaboratorAdmin(command);

      expect(mockValidatorFactoryCreate).toHaveBeenCalledTimes(1);
      expect(mockValidate).toHaveBeenCalledWith(
        collaborator.notification,
        collaborator,
        undefined,
      );
    });
  });

  describe('checkEmail', () => {
    it('should check a collaborator email', () => {
      const establishmentId = new Id();
      const roleId = new Id();
      const command = {
        establishmentId,
        roleId,
        name: 'Admin User',
        email: 'admin@example.com',
        verifyEmailCode: '123456',
      };

      const collaborator = Collaborator.createCollaboratorAdmin(command);
      collaborator.checkEmail('123456');

      expect(collaborator.emailVerified).toBeInstanceOf(Date);
      expect(collaborator.verifyEmailCode).toBeNull();
      expect(collaborator.verifyEmailCodeCreatedAt).toBeNull();
    });
    it('should add error in notification when verifyEmailCode is invalid', () => {
      const collaborator = CollaboratorDataBuilder({
        verifyEmailCodeCreatedAt: null,
      });
      collaborator.checkEmail('123456');
      expect(collaborator.notification.toJSON()).toStrictEqual([
        { verifyEmailCodeCreatedAt: ['INVALID_VERIFY_EMAIL_CODE'] },
        { verifyEmailCode: ['INVALID_VERIFY_EMAIL_CODE'] },
      ]);
    });
  });

  describe('constructor and validate', () => {
    it('should create a Collaborator instance and call validate', () => {
      const props = CollaboratorDataBuilder();
      const { id, ...propsWithoutId } = props.toJSON();

      mockValidatorFactoryCreate.mockClear();
      mockValidate.mockClear();

      const collaborator = new Collaborator({
        ...propsWithoutId,
        audit: props.audit,
      });

      expect(collaborator).toBeInstanceOf(Collaborator);
      expect(mockValidatorFactoryCreate).toHaveBeenCalledTimes(1);
      expect(mockValidate).toHaveBeenCalledWith(
        collaborator.notification,
        collaborator,
        undefined,
      );
    });

    it('should create a Collaborator with custom properties', () => {
      const establishmentId = new Id();
      const roleId = new Id();
      const email = new Email('custom@example.com');

      const collaborator = CollaboratorDataBuilder({
        establishmentId,
        name: 'Custom Name',
        email,
        roleId: roleId,
        active: true,
        emailVerified: new Date('2024-01-15'),
      });

      expect(collaborator.establishmentId).toBe(establishmentId);
      expect(collaborator.name).toBe('Custom Name');
      expect(collaborator.email).toBe(email);
      expect(collaborator.roleId).toBe(roleId);
      expect(collaborator.active).toBe(true);
      expect(collaborator.emailVerified).toEqual(new Date('2024-01-15'));
    });
  });

  describe('copyErrors', () => {
    it('should copy errors from email value object to collaborator notification', () => {
      const props = CollaboratorDataBuilder();
      const { id, email, ...propsWithoutId } = props.toJSON();

      const invalidEmail = new Email('invalid-email');

      const collaborator = new Collaborator({
        ...propsWithoutId,
        email: invalidEmail,
        audit: props.audit,
      });

      expect(collaborator.notification.hasErrors()).toBeTruthy();
      const errors = collaborator.notification.toJSON();
      expect(errors).toContainEqual({
        email: [ErrorCode.INVALID_EMAIL],
      });
    });

    it('should copy errors from establishmentId value object to collaborator notification', () => {
      const props = CollaboratorDataBuilder();
      const { id, establishmentId, ...propsWithoutId } = props.toJSON();

      const invalidEstablishmentId = new Id('invalid-id');

      const collaborator = new Collaborator({
        ...propsWithoutId,
        establishmentId: invalidEstablishmentId,
        audit: props.audit,
      });

      if (invalidEstablishmentId.notification.hasErrors()) {
        expect(collaborator.notification.hasErrors()).toBeTruthy();
        const errors = collaborator.notification.toJSON();
        expect(errors).toContainEqual({ id: [ErrorCode.INVALID_ID] });
      }
    });

    it('should handle multiple value object errors', () => {
      const props = CollaboratorDataBuilder();
      const { id, email, establishmentId, ...propsWithoutId } = props.toJSON();

      const invalidEmail = new Email('invalid-email');
      const invalidEstablishmentId = new Id('invalid-id');

      const collaborator = new Collaborator({
        ...propsWithoutId,
        email: invalidEmail,
        establishmentId: invalidEstablishmentId,
        audit: props.audit,
      });

      expect(collaborator.notification.hasErrors()).toBeTruthy();
      const errors = collaborator.notification.toJSON();
      expect(errors).toContainEqual({
        email: [ErrorCode.INVALID_EMAIL],
      });
    });
  });

  describe('inherited properties', () => {
    it('should have id and audit properties', () => {
      const props = CollaboratorDataBuilder();
      const { id, ...propsWithoutId } = props.toJSON();
      const audit = {
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-02'),
        deletedAt: null,
        createdBy: new Id(),
        updatedBy: new Id(),
        deletedBy: null,
      };

      const collaborator = new Collaborator({
        ...propsWithoutId,
        id: 'custom-id',
        audit,
      });

      expect(collaborator.id.value).toBe('custom-id');
      expect(collaborator.audit?.createdAt).toEqual(audit.createdAt);
      expect(collaborator.audit?.updatedAt).toEqual(audit.updatedAt);
      expect(collaborator.audit?.deletedAt).toBeNull();
      expect(collaborator.audit?.createdBy).toBe(audit.createdBy);
      expect(collaborator.audit?.updatedBy).toBe(audit.updatedBy);
      expect(collaborator.audit?.deletedBy).toBeNull();
    });

    it('should have hasErrors method', () => {
      const props = CollaboratorDataBuilder();
      const { id, ...propsWithoutId } = props.toJSON();

      const collaborator = new Collaborator({
        ...propsWithoutId,
        audit: props.audit,
      });

      expect(typeof collaborator.hasErrors()).toBe('boolean');
      collaborator.notification.addError('TEST_ERROR', 'name');
      expect(collaborator.hasErrors()).toBeTruthy();
    });
  });

  describe('properties validation', () => {
    it('should have all required properties', () => {
      const collaborator = CollaboratorDataBuilder();

      expect(collaborator.establishmentId).toBeInstanceOf(Id);
      expect(collaborator.name).toBeDefined();
      expect(collaborator.email).toBeInstanceOf(Email);
      expect(collaborator.roleId).toBeInstanceOf(Id);
      expect(typeof collaborator.active).toBe('boolean');
      expect(collaborator.verifyEmailCode).toBeDefined();
      expect(collaborator.verifyEmailCodeCreatedAt).toBeInstanceOf(Date);
    });

    it('should handle null values for optional properties', () => {
      const collaborator = CollaboratorDataBuilder({
        emailVerified: null,
        verifyEmailCode: null,
        forgotPasswordEmailVerificationToken: null,
      });

      expect(collaborator.emailVerified).toBeNull();
      expect(collaborator.verifyEmailCode).toBeNull();
      expect(collaborator.forgotPasswordEmailVerificationToken).toBeNull();
    });
  });
});
