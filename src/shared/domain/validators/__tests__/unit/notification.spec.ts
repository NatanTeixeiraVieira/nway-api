import { Notification } from '@/shared/domain/validators/notification';

describe('Notification unit tests', () => {
  let sut: Notification;

  beforeEach(() => {
    sut = new Notification();
  });

  describe('addError', () => {
    it('should add error with field', () => {
      sut.addError('Error message', 'email');

      expect(sut.hasErrors()).toBeTruthy();
      expect(sut['errors'].get('email')).toStrictEqual(['Error message']);
    });

    it('should add multiple errors to the same field', () => {
      sut.addError('Error 1', 'email');
      sut.addError('Error 2', 'email');

      expect(sut['errors'].get('email')).toStrictEqual(['Error 1', 'Error 2']);
    });

    it('should not duplicate errors in the same field', () => {
      sut.addError('Error message', 'email');
      sut.addError('Error message', 'email');

      expect(sut['errors'].get('email')).toStrictEqual(['Error message']);
    });

    it('should add error without field', () => {
      sut.addError('Global error');

      expect(sut.hasErrors()).toBeTruthy();
      expect(sut['errors'].get('Global error')).toBe('Global error');
    });

    it('should add multiple errors without field', () => {
      sut.addError('Error 1');
      sut.addError('Error 2');

      expect(sut['errors'].size).toBe(2);
      expect(sut['errors'].get('Error 1')).toBe('Error 1');
      expect(sut['errors'].get('Error 2')).toBe('Error 2');
    });
  });

  describe('setError', () => {
    it('should set error with field as string', () => {
      sut.setError('Error message', 'email');

      expect(sut['errors'].get('email')).toStrictEqual(['Error message']);
    });

    it('should set error with field as array', () => {
      sut.setError(['Error 1', 'Error 2'], 'email');

      expect(sut['errors'].get('email')).toStrictEqual(['Error 1', 'Error 2']);
    });

    it('should replace existing errors when setting with field', () => {
      sut.setError('Error 1', 'email');
      sut.setError('Error 2', 'email');

      expect(sut['errors'].get('email')).toStrictEqual(['Error 2']);
    });

    it('should set error without field as string', () => {
      sut.setError('Global error');

      expect(sut['errors'].get('Global error')).toBe('Global error');
    });

    it('should set error without field as array', () => {
      sut.setError(['Error 1', 'Error 2']);

      expect(sut['errors'].size).toBe(2);
      expect(sut['errors'].get('Error 1')).toBe('Error 1');
      expect(sut['errors'].get('Error 2')).toBe('Error 2');
    });

    it('should handle empty array without field', () => {
      sut.setError([]);

      expect(sut['errors'].size).toBe(0);
      expect(sut.hasErrors()).toBeFalsy();
    });
  });

  describe('hasErrors', () => {
    it('should return false when there are no errors', () => {
      expect(sut.hasErrors()).toBeFalsy();
    });

    it('should return true when there are errors with field', () => {
      sut.addError('Error', 'email');
      expect(sut.hasErrors()).toBeTruthy();
    });

    it('should return true when there are errors without field', () => {
      sut.addError('Global error');
      expect(sut.hasErrors()).toBeTruthy();
    });

    it('should return true when there are multiple errors', () => {
      sut.addError('Error 1', 'email');
      sut.addError('Error 2', 'password');
      sut.addError('Global error');
      expect(sut.hasErrors()).toBeTruthy();
    });
  });

  describe('copyErrors', () => {
    it('should copy errors from another notification with fields', () => {
      const sourceNotification = new Notification();
      sourceNotification.addError('Error 1', 'email');
      sourceNotification.addError('Error 2', 'email');
      sourceNotification.addError('Error 3', 'password');

      const targetNotification = new Notification();
      targetNotification.copyErrors(sourceNotification);

      expect(targetNotification.hasErrors()).toBeTruthy();
      expect(targetNotification['errors'].get('email')).toStrictEqual([
        'Error 1',
        'Error 2',
      ]);
      expect(targetNotification['errors'].get('password')).toStrictEqual([
        'Error 3',
      ]);
    });

    it('should copy errors from another notification without fields', () => {
      const sourceNotification = new Notification();
      sourceNotification.addError('Global error 1');
      sourceNotification.addError('Global error 2');

      const targetNotification = new Notification();
      targetNotification.copyErrors(sourceNotification);

      expect(targetNotification.hasErrors()).toBeTruthy();
      expect(targetNotification['errors'].get('Global error 1')).toBe(
        'Global error 1',
      );
      expect(targetNotification['errors'].get('Global error 2')).toBe(
        'Global error 2',
      );
    });

    it('should copy mixed errors (with and without fields)', () => {
      const sourceNotification = new Notification();
      sourceNotification.addError('Error 1', 'email');
      sourceNotification.addError('Global error');

      const targetNotification = new Notification();
      targetNotification.copyErrors(sourceNotification);

      expect(targetNotification.hasErrors()).toBeTruthy();
      expect(targetNotification['errors'].get('email')).toStrictEqual([
        'Error 1',
      ]);
      expect(targetNotification['errors'].get('Global error')).toBe(
        'Global error',
      );
    });

    it('should merge errors when copying to notification with existing errors', () => {
      const sourceNotification = new Notification();
      sourceNotification.addError('Error 1', 'email');
      sourceNotification.addError('Error 2', 'password');

      const targetNotification = new Notification();
      targetNotification.addError('Existing error', 'email');
      targetNotification.copyErrors(sourceNotification);

      expect(targetNotification['errors'].get('email')).toStrictEqual([
        'Existing error',
        'Error 1',
      ]);
      expect(targetNotification['errors'].get('password')).toStrictEqual([
        'Error 2',
      ]);
    });

    it('should not copy errors from empty notification', () => {
      const sourceNotification = new Notification();
      const targetNotification = new Notification();
      targetNotification.copyErrors(sourceNotification);

      expect(targetNotification.hasErrors()).toBeFalsy();
    });

    it('should maintain existing global errors when copying', () => {
      const sourceNotification = new Notification();
      sourceNotification.addError('New global error');

      const targetNotification = new Notification();
      targetNotification.addError('Existing global error');
      targetNotification.copyErrors(sourceNotification);

      expect(targetNotification.hasErrors()).toBeTruthy();
      expect(targetNotification['errors'].get('Existing global error')).toBe(
        'Existing global error',
      );
      expect(targetNotification['errors'].get('New global error')).toBe(
        'New global error',
      );
    });
  });

  describe('replaceErrors', () => {
    it('should replace errors from another notification with fields', () => {
      const sourceNotification = new Notification();
      sourceNotification.addError('Error 1', 'email');
      sourceNotification.addError('Error 2', 'email');
      sourceNotification.addError('Error 3', 'password');

      const targetNotification = new Notification();
      targetNotification.replaceErrors(sourceNotification);

      expect(targetNotification.hasErrors()).toBeTruthy();
      expect(targetNotification['errors'].get('email')).toStrictEqual([
        'Error 1',
        'Error 2',
      ]);
      expect(targetNotification['errors'].get('password')).toStrictEqual([
        'Error 3',
      ]);
    });

    it('should replace errors from another notification without fields', () => {
      const sourceNotification = new Notification();
      sourceNotification.addError('Global error 1');
      sourceNotification.addError('Global error 2');

      const targetNotification = new Notification();
      targetNotification.replaceErrors(sourceNotification);

      expect(targetNotification.hasErrors()).toBeTruthy();
      expect(targetNotification['errors'].get('Global error 1')).toStrictEqual([
        'Global error 1',
      ]);
      expect(targetNotification['errors'].get('Global error 2')).toStrictEqual([
        'Global error 2',
      ]);
    });

    it('should replace mixed errors (with and without fields)', () => {
      const sourceNotification = new Notification();
      sourceNotification.addError('Error 1', 'email');
      sourceNotification.addError('Global error');

      const targetNotification = new Notification();
      targetNotification.replaceErrors(sourceNotification);

      expect(targetNotification.hasErrors()).toBeTruthy();
      expect(targetNotification['errors'].get('email')).toStrictEqual([
        'Error 1',
      ]);
      expect(targetNotification['errors'].get('Global error')).toStrictEqual([
        'Global error',
      ]);
    });

    it('should replace existing errors when replacing from notification', () => {
      const sourceNotification = new Notification();
      sourceNotification.addError('Error 1', 'email');
      sourceNotification.addError('Error 2', 'password');

      const targetNotification = new Notification();
      targetNotification.addError('Existing error', 'email');
      targetNotification.addError('Another existing error', 'name');
      targetNotification.replaceErrors(sourceNotification);

      expect(targetNotification['errors'].get('email')).toStrictEqual([
        'Error 1',
      ]);
      expect(targetNotification['errors'].get('password')).toStrictEqual([
        'Error 2',
      ]);
      expect(targetNotification['errors'].get('name')).toStrictEqual([
        'Another existing error',
      ]);
    });

    it('should replace existing global errors when replacing', () => {
      const sourceNotification = new Notification();
      sourceNotification.addError('New global error');

      const targetNotification = new Notification();
      targetNotification.addError('Existing global error');
      targetNotification.addError('Another existing global error');
      targetNotification.replaceErrors(sourceNotification);

      expect(targetNotification.hasErrors()).toBeTruthy();
      expect(targetNotification['errors'].get('Existing global error')).toBe(
        'Existing global error',
      );
      expect(
        targetNotification['errors'].get('Another existing global error'),
      ).toBe('Another existing global error');
      expect(
        targetNotification['errors'].get('New global error'),
      ).toStrictEqual(['New global error']);
    });

    it('should not replace errors from empty notification', () => {
      const sourceNotification = new Notification();
      const targetNotification = new Notification();
      targetNotification.addError('Existing error', 'email');
      targetNotification.replaceErrors(sourceNotification);

      expect(targetNotification.hasErrors()).toBeTruthy();
      expect(targetNotification['errors'].get('email')).toStrictEqual([
        'Existing error',
      ]);
    });

    it('should replace errors that exist in source, not merge them', () => {
      const sourceNotification = new Notification();
      sourceNotification.addError('Source error 1', 'field1');
      sourceNotification.addError('Source error 2', 'field2');

      const targetNotification = new Notification();
      targetNotification.addError('Target error 1', 'field1');
      targetNotification.addError('Target error 2', 'field3');
      targetNotification.addError('Target global error');
      targetNotification.replaceErrors(sourceNotification);

      expect(targetNotification.hasErrors()).toBeTruthy();
      expect(targetNotification['errors'].get('field1')).toStrictEqual([
        'Source error 1',
      ]);
      expect(targetNotification['errors'].get('field2')).toStrictEqual([
        'Source error 2',
      ]);
      expect(targetNotification['errors'].get('field3')).toStrictEqual([
        'Target error 2',
      ]);
      expect(targetNotification['errors'].get('Target global error')).toBe(
        'Target global error',
      );
    });
  });

  describe('toJSON', () => {
    it('should convert errors without fields to JSON', () => {
      sut.addError('Global error 1');
      sut.addError('Global error 2');

      const json = sut.toJSON();

      expect(json).toContain('Global error 1');
      expect(json).toContain('Global error 2');
      expect(json.length).toBe(2);
    });

    it('should convert errors with fields to JSON', () => {
      sut.addError('Error 1', 'email');
      sut.addError('Error 2', 'email');
      sut.addError('Error 3', 'password');

      const json = sut.toJSON();

      expect(json).toContainEqual({ email: ['Error 1', 'Error 2'] });
      expect(json).toContainEqual({ password: ['Error 3'] });
      expect(json.length).toBe(2);
    });

    it('should convert mixed errors to JSON', () => {
      sut.addError('Global error');
      sut.addError('Error 1', 'email');
      sut.addError('Error 2', 'email');

      const json = sut.toJSON();

      expect(json).toContain('Global error');
      expect(json).toContainEqual({ email: ['Error 1', 'Error 2'] });
      expect(json.length).toBe(2);
    });

    it('should return empty array when there are no errors', () => {
      const json = sut.toJSON();

      expect(json).toStrictEqual([]);
    });

    it('should handle single error with field correctly', () => {
      sut.setError('Single error', 'email');

      const json = sut.toJSON();

      expect(json).toStrictEqual([{ email: ['Single error'] }]);
    });

    it('should handle single error without field correctly', () => {
      sut.setError('Single global error');

      const json = sut.toJSON();

      expect(json).toStrictEqual(['Single global error']);
    });
  });

  describe('integration scenarios', () => {
    it('should handle complex workflow with multiple operations', () => {
      // Add errors with fields
      sut.addError('Email is required', 'email');
      sut.addError('Email is invalid', 'email');
      sut.addError('Password is too short', 'password');

      // Add global error
      sut.addError('Form has errors');

      expect(sut.hasErrors()).toBeTruthy();
      expect(sut['errors'].get('email')).toStrictEqual([
        'Email is required',
        'Email is invalid',
      ]);
      expect(sut['errors'].get('password')).toStrictEqual([
        'Password is too short',
      ]);
      expect(sut['errors'].get('Form has errors')).toBe('Form has errors');

      // Replace email errors
      sut.setError('Email format is invalid', 'email');
      expect(sut['errors'].get('email')).toStrictEqual([
        'Email format is invalid',
      ]);

      // Convert to JSON
      const json = sut.toJSON();
      expect(json.length).toBe(3);
      expect(json).toContain('Form has errors');
      expect(json).toContainEqual({ email: ['Email format is invalid'] });
      expect(json).toContainEqual({ password: ['Password is too short'] });
    });

    it('should copy errors and maintain all properties', () => {
      const source = new Notification();
      source.addError('Error 1', 'field1');
      source.addError('Error 2', 'field1');
      source.addError('Error 3', 'field2');
      source.addError('Global error');

      const target = new Notification();
      target.copyErrors(source);

      expect(target.hasErrors()).toBe(source.hasErrors());
      expect(target['errors'].get('field1')).toStrictEqual([
        'Error 1',
        'Error 2',
      ]);
      expect(target['errors'].get('field2')).toStrictEqual(['Error 3']);
      expect(target['errors'].get('Global error')).toBe('Global error');
    });
  });
});
