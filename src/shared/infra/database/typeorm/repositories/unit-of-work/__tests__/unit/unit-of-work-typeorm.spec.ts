import { AggregateRoot } from '@/shared/domain/entities/aggregate-root';
import { Audit, BaseProps } from '@/shared/domain/entities/entity';
import { EventDispatcher } from '@/shared/domain/events/event-dispatcher';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { UnitOfWorkTypeOrm } from '@/shared/infra/database/typeorm/repositories/unit-of-work/unit-of-work-typeorm';

jest.mock('typeorm-transactional', () => ({
  Transactional: jest.fn(
    () =>
      (
        _target: unknown,
        _propertyKey: string,
        descriptor: PropertyDescriptor,
      ) =>
        descriptor,
  ),
}));

describe('UnitOfWorkTypeOrm unit tests', () => {
  let sut: UnitOfWorkTypeOrm;
  let mockEventDispatcher: jest.Mocked<EventDispatcher>;

  beforeEach(() => {
    jest.clearAllMocks();

    mockEventDispatcher = {
      publish: jest.fn(),
    } as any;

    sut = new UnitOfWorkTypeOrm(mockEventDispatcher);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('do method', () => {
    it('should execute work function successfully', async () => {
      const workFn = jest.fn(async () => 'result');

      const result = await sut.do(workFn);

      expect(result).toBe('result');
      expect(workFn).toHaveBeenCalledWith(sut);
    });

    it('should pass error through from work function', async () => {
      const workFn = jest.fn(async () => {
        throw new Error('Work function failed');
      });

      await expect(sut.do(workFn)).rejects.toThrow('Work function failed');
    });

    it('should handle nested transactions with same instance', async () => {
      const nestedWorkFn = jest.fn(async () => 'nested-result');
      const workFn = jest.fn(async (uow) => {
        const nestedResult = await uow.do(nestedWorkFn);
        return `outer-${nestedResult}`;
      });

      const result = await sut.do(workFn);

      expect(result).toBe('outer-nested-result');
    });

    it('should propagate error from nested work function', async () => {
      const error = new Error('Nested work failed');
      const nestedWorkFn = jest.fn(async () => {
        throw error;
      });
      const workFn = jest.fn(async (uow) => {
        return await uow.do(nestedWorkFn);
      });

      await expect(sut.do(workFn)).rejects.toThrow('Nested work failed');
    });

    it('should return the value from work function', async () => {
      const expectedResult = { data: 'test', count: 42 };
      const workFn = jest.fn(async () => expectedResult);

      const result = await sut.do(workFn);

      expect(result).toEqual(expectedResult);
    });

    it('should handle work function returning null', async () => {
      const workFn = jest.fn(async () => null);

      const result = await sut.do(workFn);

      expect(result).toBeNull();
    });

    it('should handle work function returning undefined', async () => {
      const workFn = jest.fn(async () => undefined);

      const result = await sut.do(workFn);

      expect(result).toBeUndefined();
    });
  });

  describe('addAggregateRoot and getAggregateRoots', () => {
    it('should add and retrieve aggregate roots', () => {
      const mockAggregateRoot1 = { id: '1' } as unknown as AggregateRoot<
        BaseProps,
        Audit
      >;
      const mockAggregateRoot2 = { id: '2' } as unknown as AggregateRoot<
        BaseProps,
        Audit
      >;

      sut.addAggregateRoot(mockAggregateRoot1);
      sut.addAggregateRoot(mockAggregateRoot2);

      const aggregateRoots = sut.getAggregateRoots();

      expect(aggregateRoots).toHaveLength(2);
      expect(aggregateRoots).toEqual([mockAggregateRoot1, mockAggregateRoot2]);
    });

    it('should not add duplicate aggregate roots', () => {
      const mockAggregateRoot = { id: '1' } as unknown as AggregateRoot<
        BaseProps,
        Audit
      >;

      sut.addAggregateRoot(mockAggregateRoot);
      sut.addAggregateRoot(mockAggregateRoot);

      const aggregateRoots = sut.getAggregateRoots();

      expect(aggregateRoots).toHaveLength(1);
      expect(aggregateRoots).toEqual([mockAggregateRoot]);
    });

    it('should return empty array when no aggregate roots added', () => {
      const aggregateRoots = sut.getAggregateRoots();

      expect(aggregateRoots).toEqual([]);
    });

    it('should clear aggregate roots after successful transaction', async () => {
      const mockAggregateRoot = { id: '1' } as unknown as AggregateRoot<
        BaseProps,
        Audit
      >;
      const workFn = jest.fn(async (uow) => {
        uow.addAggregateRoot(mockAggregateRoot);
        return 'result';
      });

      await sut.do(workFn);

      expect(sut.getAggregateRoots()).toHaveLength(0);
    });

    it('should clear aggregate roots after error in transaction', async () => {
      const mockAggregateRoot = { id: '1' } as unknown as AggregateRoot<
        BaseProps,
        Audit
      >;
      const workFn = jest.fn(async (uow) => {
        uow.addAggregateRoot(mockAggregateRoot);
        throw new Error('Transaction failed');
      });

      await expect(sut.do(workFn)).rejects.toThrow('Transaction failed');

      expect(sut.getAggregateRoots()).toHaveLength(0);
    });
  });

  describe('transaction lifecycle and depth management', () => {
    it('should properly manage depth counter for nested transactions', async () => {
      let outerDepth = 0;
      let innerDepth = 0;

      const innerWork = jest.fn(async () => {
        innerDepth++;
        return 'inner';
      });

      const outerWork = jest.fn(async (uow) => {
        outerDepth++;
        await uow.do(innerWork);
        return 'outer';
      });

      await sut.do(outerWork);

      expect(outerDepth).toBe(1);
      expect(innerDepth).toBe(1);
    });

    it('should handle triple nested transactions', async () => {
      const level3Work = jest.fn(async () => 'level3');
      const level2Work = jest.fn(async (uow) => {
        return await uow.do(level3Work);
      });
      const level1Work = jest.fn(async (uow) => {
        return await uow.do(level2Work);
      });

      const result = await sut.do(level1Work);

      expect(result).toBe('level3');
      expect(level1Work).toHaveBeenCalled();
      expect(level2Work).toHaveBeenCalled();
      expect(level3Work).toHaveBeenCalled();
    });

    it('should maintain same instance reference during nested calls', async () => {
      let firstUow: UnitOfWork | null = null;
      let secondUow: UnitOfWork | null = null;

      const innerWork = jest.fn(async (uow) => {
        secondUow = uow;
        return 'inner';
      });

      const outerWork = jest.fn(async (uow) => {
        firstUow = uow;
        await uow.do(innerWork);
        return 'outer';
      });

      await sut.do(outerWork);

      expect(firstUow).toBe(sut);
      expect(secondUow).toBe(sut);
    });
  });

  describe('event dispatching', () => {
    it('should publish events for all aggregate roots after successful transaction', async () => {
      const mockAggregateRoot1 = { id: '1' } as unknown as AggregateRoot<
        BaseProps,
        Audit
      >;
      const mockAggregateRoot2 = { id: '2' } as unknown as AggregateRoot<
        BaseProps,
        Audit
      >;

      const workFn = jest.fn(async (uow) => {
        uow.addAggregateRoot(mockAggregateRoot1);
        uow.addAggregateRoot(mockAggregateRoot2);
        return 'success';
      });

      await sut.do(workFn);

      expect(mockEventDispatcher.publish).toHaveBeenCalledTimes(2);
      expect(mockEventDispatcher.publish).toHaveBeenCalledWith(
        mockAggregateRoot1,
      );
      expect(mockEventDispatcher.publish).toHaveBeenCalledWith(
        mockAggregateRoot2,
      );
    });

    it('should not publish events when transaction fails', async () => {
      const mockAggregateRoot = { id: '1' } as unknown as AggregateRoot<
        BaseProps,
        Audit
      >;

      const workFn = jest.fn(async (uow) => {
        uow.addAggregateRoot(mockAggregateRoot);
        throw new Error('Transaction failed');
      });

      await expect(sut.do(workFn)).rejects.toThrow('Transaction failed');

      expect(mockEventDispatcher.publish).not.toHaveBeenCalled();
    });

    it('should not publish duplicate events for same aggregate root', async () => {
      const mockAggregateRoot = { id: '1' } as unknown as AggregateRoot<
        BaseProps,
        Audit
      >;

      const workFn = jest.fn(async (uow) => {
        uow.addAggregateRoot(mockAggregateRoot);
        uow.addAggregateRoot(mockAggregateRoot);
        return 'success';
      });

      await sut.do(workFn);

      expect(mockEventDispatcher.publish).toHaveBeenCalledTimes(1);
      expect(mockEventDispatcher.publish).toHaveBeenCalledWith(
        mockAggregateRoot,
      );
    });

    it('should only publish events at outermost transaction completion', async () => {
      const mockAggregateRoot1 = { id: '1' } as unknown as AggregateRoot<
        BaseProps,
        Audit
      >;
      const mockAggregateRoot2 = { id: '2' } as unknown as AggregateRoot<
        BaseProps,
        Audit
      >;

      const innerWork = jest.fn(async (uow) => {
        uow.addAggregateRoot(mockAggregateRoot2);
        return 'inner';
      });

      const outerWork = jest.fn(async (uow) => {
        uow.addAggregateRoot(mockAggregateRoot1);
        await uow.do(innerWork);
        return 'outer';
      });

      await sut.do(outerWork);

      expect(mockEventDispatcher.publish).toHaveBeenCalledTimes(2);
    });

    it('should handle event dispatcher errors', async () => {
      const mockAggregateRoot = { id: '1' } as unknown as AggregateRoot<
        BaseProps,
        Audit
      >;
      const publishError = new Error('Event publish failed');

      mockEventDispatcher.publish.mockRejectedValueOnce(publishError);

      const workFn = jest.fn(async (uow) => {
        uow.addAggregateRoot(mockAggregateRoot);
        return 'success';
      });

      await expect(sut.do(workFn)).rejects.toThrow('Event publish failed');
    });

    it('should not publish events when no aggregate roots are added', async () => {
      const workFn = jest.fn(async () => 'success');

      await sut.do(workFn);

      expect(mockEventDispatcher.publish).not.toHaveBeenCalled();
    });
  });
});
