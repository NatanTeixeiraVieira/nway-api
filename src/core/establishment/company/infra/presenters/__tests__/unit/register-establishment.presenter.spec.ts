import { EstablishmentOutput } from '@/core/establishment/company/application/outputs/establishment.output';
import { RegisterEstablishmentPresenter } from '@/core/establishment/company/infra/presenters/register-establishment.presenter';

describe('RegisterEstablishmentPresenter Unit Tests', () => {
  describe('constructor', () => {
    it('should create an instance with valid EstablishmentOutput', () => {
      const mockOutput: EstablishmentOutput = {
        id: { value: 'test-id-123' },
      } as EstablishmentOutput;

      const presenter = new RegisterEstablishmentPresenter(mockOutput);

      expect(presenter).toBeInstanceOf(RegisterEstablishmentPresenter);
    });

    it('should extract id from EstablishmentOutput and assign to presenter id property', () => {
      const testId = 'establishment-uuid-12345';
      const mockOutput: EstablishmentOutput = {
        id: { value: testId },
      } as EstablishmentOutput;

      const presenter = new RegisterEstablishmentPresenter(mockOutput);

      expect(presenter.id).toBe(testId);
    });
  });

  describe('id property', () => {
    it('should correctly map different id values from output', () => {
      const idValues = [
        '550e8400-e29b-41d4-a716-446655440000',
        'simple-id',
        'id-with-dashes-123-456',
      ];

      idValues.forEach((idValue) => {
        const mockOutput: EstablishmentOutput = {
          id: { value: idValue },
        } as EstablishmentOutput;

        const presenter = new RegisterEstablishmentPresenter(mockOutput);

        expect(presenter.id).toBe(idValue);
      });
    });

    it('should be a string type', () => {
      const mockOutput: EstablishmentOutput = {
        id: { value: 'test-id' },
      } as EstablishmentOutput;

      const presenter = new RegisterEstablishmentPresenter(mockOutput);

      expect(typeof presenter.id).toBe('string');
    });

    it('should preserve id value exactly as provided in output.id.value', () => {
      const specialId = 'id-with-special-chars-!@#$%';
      const mockOutput: EstablishmentOutput = {
        id: { value: specialId },
      } as EstablishmentOutput;

      const presenter = new RegisterEstablishmentPresenter(mockOutput);

      expect(presenter.id).toBe(specialId);
      expect(presenter.id).toEqual(specialId);
    });
  });

  describe('integration', () => {
    it('should handle multiple presenter instances independently', () => {
      const output1: EstablishmentOutput = {
        id: { value: 'id-1' },
      } as EstablishmentOutput;
      const output2: EstablishmentOutput = {
        id: { value: 'id-2' },
      } as EstablishmentOutput;

      const presenter1 = new RegisterEstablishmentPresenter(output1);
      const presenter2 = new RegisterEstablishmentPresenter(output2);

      expect(presenter1.id).toBe('id-1');
      expect(presenter2.id).toBe('id-2');
      expect(presenter1.id).not.toBe(presenter2.id);
    });
  });
});
