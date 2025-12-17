import { ErrorCode } from '@/shared/domain/errors/code/error-code';
import { Id } from '@/shared/domain/vos/id.vo';
import { validate as uuidValidate } from 'uuid';

describe('Id Unit Tests', () => {
  let validateSpy = jest.spyOn(Id.prototype as any, 'validate');

  beforeEach(() => {
    validateSpy.mockClear();
  });

  test('should add error when id is invalid', () => {
    const id = new Id('invalid-uuid');

    expect(id.notification.hasErrors()).toBeTruthy();
    expect(id.notification['errors'].size).toBe(1);
    expect(id.notification['errors'].get('id')).toStrictEqual([
      ErrorCode.INVALID_ID,
    ]);
    expect(validateSpy).toHaveBeenCalledTimes(1);
  });

  test('should create a valid id', () => {
    const id = new Id();
    expect(id.value).toBeDefined();
    expect(uuidValidate(id.value)).toBeTruthy();
    expect(validateSpy).toHaveBeenCalledTimes(1);
  });

  test('should accept a valid uuid', () => {
    const uuid = new Id('c3e9b0d0-7b6f-4a8e-8e1f-3f9e6a2f7e3c');
    expect(uuid.value).toBe('c3e9b0d0-7b6f-4a8e-8e1f-3f9e6a2f7e3c');
    expect(validateSpy).toHaveBeenCalledTimes(1);
  });
});
