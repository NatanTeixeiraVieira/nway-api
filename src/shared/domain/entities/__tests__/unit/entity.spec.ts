import { Audit, Entity } from '@/shared/domain/entities/entity';
import { Id } from '@/shared/domain/vos/id.vo';

type StubEntityProps = {
  name: string;
  value?: number;
};

interface StubEntity extends StubEntityProps {}

class StubEntity extends Entity<StubEntityProps, Audit> {}

describe('Entity unit tests', () => {
  describe('constructor', () => {
    it('should create entity with auto-generated id when not provided', () => {
      const entity = new StubEntity({ name: 'Test' });

      expect(entity.id).toBeInstanceOf(Id);
      expect(entity.id.value).toBeDefined();
      expect(entity.name).toBe('Test');
    });

    it('should create entity with provided id', () => {
      const id = crypto.randomUUID();
      const entity = new StubEntity({ id, name: 'Test' });

      expect(entity.id.value).toBe(id);
    });

    it('should create entity with optional props', () => {
      const entity = new StubEntity({ name: 'Test', value: 42 });

      expect(entity.name).toBe('Test');
      expect(entity.value).toBe(42);
    });
  });

  describe('audit', () => {
    it('should return undefined when audit is not provided', () => {
      const entity = new StubEntity({ name: 'Test' });

      expect(entity.audit).toBeUndefined();
    });

    it('should set audit when provided', () => {
      const now = new Date();
      const userId = new Id();
      const entity = new StubEntity({
        name: 'Test',
        audit: {
          createdAt: now,
          createdBy: userId,
        },
      });

      expect(entity.audit?.createdAt).toBe(now);
      expect(entity.audit?.createdBy).toBe(userId);
    });

    it('should normalize audit by removing undefined values', () => {
      const now = new Date();
      const entity = new StubEntity({
        name: 'Test',
        audit: {
          createdAt: now,
          updatedAt: undefined,
          deletedAt: null,
        },
      });

      expect(entity.audit?.createdAt).toBe(now);
      expect(entity.audit?.deletedAt).toBeNull();
      expect(entity.audit).not.toHaveProperty('updatedAt');
    });
  });

  describe('toJSON', () => {
    it('should return entity props as JSON', () => {
      const id = crypto.randomUUID();
      const entity = new StubEntity({ id, name: 'Test', value: 100 });
      const json = entity.toJSON();

      expect(json.id.value).toBe(id);
      expect(json.name).toBe('Test');
      expect(json.value).toBe(100);
    });
  });

  describe('notification', () => {
    it('should have notification instance', () => {
      const entity = new StubEntity({ name: 'Test' });

      expect(entity.notification).toBeDefined();
    });
  });
});
