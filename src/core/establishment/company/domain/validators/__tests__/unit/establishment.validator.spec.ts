import { EstablishmentErrorCode } from '@/core/establishment/company/domain/errors/code/establishment-error-code';
import { EstablishmentDataBuilder } from '@/core/establishment/company/domain/testing/helpers/establishment-data-builder';
import { EstablishmentValidatorFactory } from '@/core/establishment/company/domain/validators/establishment.validator';
import { Payer } from '@/core/establishment/company/domain/vos/payer.vo';
import { ClassValidatorFields } from '@/shared/domain/validators/class-validator-fields';
import { Notification } from '@/shared/domain/validators/notification';
import { Cpf } from '@/shared/domain/vos/cpf.vo';
import { Email } from '@/shared/domain/vos/email.vo';

// jest.mock('@/shared/domain/validators/class-validator-fields');

describe('EstablishmentValidator unit tests', () => {
  let validator: ClassValidatorFields;
  let notification: Notification;
  let mockSuperValidate: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    notification = new Notification();
    validator = EstablishmentValidatorFactory.create();

    mockSuperValidate = jest.fn().mockReturnValue(true);
    jest
      .spyOn(ClassValidatorFields.prototype, 'validate')
      .mockImplementation(mockSuperValidate);
  });

  describe('EstablishmentValidatorFactory', () => {
    it('should create an instance of EstablishmentValidator', () => {
      const instance = EstablishmentValidatorFactory.create();

      expect(instance).toBeDefined();
      expect(instance).toBeInstanceOf(ClassValidatorFields);
    });
  });

  describe('validate', () => {
    it('should call super.validate with EstablishmentRules', () => {
      const establishment = EstablishmentDataBuilder();
      mockSuperValidate.mockClear(); // Clear calls from constructor

      validator.validate(notification, establishment);

      expect(mockSuperValidate).toHaveBeenCalledTimes(1);
      expect(mockSuperValidate).toHaveBeenCalledWith(
        notification,
        expect.objectContaining({
          name: establishment.name,
          corporateReason: establishment.corporateReason,
          description: establishment.description,
          showRelatedProducts: establishment.showRelatedProducts,
          active: establishment.active,
          complement: establishment.complement,
        }),
        undefined,
      );
    });

    it('should call super.validate with filtered fields when fields parameter is provided', () => {
      const establishment = EstablishmentDataBuilder();
      mockSuperValidate.mockClear(); // Clear calls from constructor
      const fields = ['name', 'corporateReason'];

      validator.validate(notification, establishment, fields);

      expect(mockSuperValidate).toHaveBeenCalledWith(
        notification,
        expect.any(Object),
        fields,
      );
    });

    it('should not pass fields parameter when empty array is provided', () => {
      const establishment = EstablishmentDataBuilder();
      mockSuperValidate.mockClear(); // Clear calls from constructor

      validator.validate(notification, establishment, []);

      expect(mockSuperValidate).toHaveBeenCalledWith(
        notification,
        expect.any(Object),
        undefined,
      );
    });

    it('should return the result from super.validate', () => {
      const establishment = EstablishmentDataBuilder();
      mockSuperValidate.mockClear(); // Clear calls from constructor
      mockSuperValidate.mockReturnValue(false);

      const result = validator.validate(notification, establishment);

      expect(result).toBeFalsy();
    });
  });

  describe('validateActiveEstablishmentRules', () => {
    it('should not add errors when establishment is not active', () => {
      const establishment = EstablishmentDataBuilder({
        active: false,
        payer: null,
        nextDueDate: null,
      });

      validator.validate(notification, establishment);

      expect(notification.hasErrors()).toBeFalsy();
      expect(mockSuperValidate).toHaveBeenCalled();
    });

    it('should not add errors when establishment is active and has payer and nextDueDate', () => {
      const payer = new Payer({
        name: 'Payer Name',
        document: new Cpf('12345678909'),
        email: new Email('payer@example.com'),
      });
      const nextDueDate = new Date();
      const establishment = EstablishmentDataBuilder({
        active: true,
        payer,
        nextDueDate,
      });

      validator.validate(notification, establishment);

      expect(notification.hasErrors()).toBeFalsy();
      expect(mockSuperValidate).toHaveBeenCalled();
    });

    it('should add error when establishment is active but payer is null', () => {
      const nextDueDate = new Date();
      const establishment = EstablishmentDataBuilder({
        active: true,
        payer: null,
        nextDueDate,
      });

      validator.validate(notification, establishment);

      expect(notification.hasErrors()).toBeTruthy();
      expect(notification.toJSON()).toContainEqual({
        payer: [EstablishmentErrorCode.ESTABLISHMENT_ACTIVE_REQUIRES_PAYER],
      });
    });

    it('should add error when establishment is active but nextDueDate is null', () => {
      const payer = new Payer({
        name: 'Payer Name',
        document: new Cpf('12345678909'),
        email: new Email('payer@example.com'),
      });
      const establishment = EstablishmentDataBuilder({
        active: true,
        payer,
        nextDueDate: null,
      });

      validator.validate(notification, establishment);

      expect(notification.hasErrors()).toBeTruthy();
      expect(notification.toJSON()).toContainEqual({
        nextDueDate: [
          EstablishmentErrorCode.ESTABLISHMENT_ACTIVE_REQUIRES_NEXT_DUE_DATE,
        ],
      });
    });

    it('should add both errors when establishment is active but payer and nextDueDate are null', () => {
      const establishment = EstablishmentDataBuilder({
        active: true,
        payer: null,
        nextDueDate: null,
      });

      validator.validate(notification, establishment);

      expect(notification.hasErrors()).toBeTruthy();
      const errors = notification.toJSON();
      expect(errors).toContainEqual({
        payer: [EstablishmentErrorCode.ESTABLISHMENT_ACTIVE_REQUIRES_PAYER],
      });
      expect(errors).toContainEqual({
        nextDueDate: [
          EstablishmentErrorCode.ESTABLISHMENT_ACTIVE_REQUIRES_NEXT_DUE_DATE,
        ],
      });
    });

    it('should validate active rules before calling super.validate', () => {
      const establishment = EstablishmentDataBuilder({
        active: true,
        payer: null,
        nextDueDate: null,
      });

      validator.validate(notification, establishment);

      expect(notification.hasErrors()).toBeTruthy();
      expect(mockSuperValidate).toHaveBeenCalled();
    });

    it('should not add errors when establishment is active and nextDueDate is a valid date', () => {
      const payer = new Payer({
        name: 'Payer Name',
        document: new Cpf('12345678909'),
        email: new Email('payer@example.com'),
      });
      const nextDueDate = new Date('2024-12-31');
      const establishment = EstablishmentDataBuilder({
        active: true,
        payer,
        nextDueDate,
      });

      validator.validate(notification, establishment);

      const errors = notification.toJSON();
      const payerErrors = errors.find(
        (error) => typeof error === 'object' && 'payer' in error,
      );
      const nextDueDateErrors = errors.find(
        (error) => typeof error === 'object' && 'nextDueDate' in error,
      );

      expect(payerErrors).toBeUndefined();
      expect(nextDueDateErrors).toBeUndefined();
    });
  });
});
