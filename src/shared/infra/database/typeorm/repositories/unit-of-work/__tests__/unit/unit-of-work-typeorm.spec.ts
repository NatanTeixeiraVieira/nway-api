import { AggregateRoot } from '@/shared/domain/entities/aggregate-root';
import { Audit, BaseProps } from '@/shared/domain/entities/entity';
import { EventDispatcher } from '@/shared/domain/events/event-dispatcher';
import { UnitOfWorkTypeOrm } from '@/shared/infra/database/typeorm/repositories/unit-of-work/unit-of-work-typeorm';
import { DataSource, EntityManager, QueryRunner } from 'typeorm';

describe('UnitOfWorkTypeOrm unit tests', () => {
  let sut: UnitOfWorkTypeOrm;
  let mockDataSource: jest.Mocked<DataSource>;
  let mockQueryRunner: jest.Mocked<QueryRunner>;
  let mockEntityManager: jest.Mocked<EntityManager>;
  let mockEventDispatcher: jest.Mocked<EventDispatcher>;

  beforeEach(() => {
    jest.clearAllMocks();

    mockEntityManager = {
      save: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
      remove: jest.fn(),
      update: jest.fn(),
    } as any;

    mockQueryRunner = {
      connect: jest.fn().mockResolvedValue(undefined),
      startTransaction: jest.fn().mockResolvedValue(undefined),
      commitTransaction: jest.fn().mockResolvedValue(undefined),
      rollbackTransaction: jest.fn().mockResolvedValue(undefined),
      release: jest.fn().mockResolvedValue(undefined),
      manager: mockEntityManager,
      isTransactionActive: false,
      isReleased: false,
    } as any;

    mockDataSource = {
      createQueryRunner: jest.fn().mockReturnValue(mockQueryRunner),
    } as any;

    mockEventDispatcher = {
      publish: jest.fn(),
    } as any;

    sut = new UnitOfWorkTypeOrm(mockDataSource, mockEventDispatcher);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('do method', () => {
    it('should execute work function successfully and commit', async () => {
      const workFn = jest.fn(async () => 'result');

      const result = await sut.do(workFn);

      expect(result).toBe('result');
      expect(mockDataSource.createQueryRunner).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.connect).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.startTransaction).toHaveBeenCalledTimes(1);
      expect(workFn).toHaveBeenCalledWith(sut);
      expect(mockQueryRunner.commitTransaction).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.release).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.rollbackTransaction).not.toHaveBeenCalled();
    });

    it('should rollback transaction on error', async () => {
      const workFn = jest.fn(async () => {
        throw new Error('Work function failed');
      });

      await expect(sut.do(workFn)).rejects.toThrow('Work function failed');

      expect(mockQueryRunner.startTransaction).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.rollbackTransaction).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.commitTransaction).not.toHaveBeenCalled();
      expect(mockQueryRunner.release).toHaveBeenCalledTimes(1);
    });

    it('should handle nested transactions (same transaction)', async () => {
      const nestedWorkFn = jest.fn(async () => 'nested-result');
      const workFn = jest.fn(async (uow) => {
        const nestedResult = await uow.do(nestedWorkFn);
        return `outer-${nestedResult}`;
      });

      const result = await sut.do(workFn);

      expect(result).toBe('outer-nested-result');
      expect(mockQueryRunner.startTransaction).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.commitTransaction).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.release).toHaveBeenCalledTimes(1);
    });

    it('should rollback nested transaction if inner work fails', async () => {
      const error = new Error('Nested work failed');
      const nestedWorkFn = jest.fn(async () => {
        throw error;
      });
      const workFn = jest.fn(async (uow) => {
        return await uow.do(nestedWorkFn);
      });

      await expect(sut.do(workFn)).rejects.toThrow('Nested work failed');

      expect(mockQueryRunner.rollbackTransaction).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.commitTransaction).not.toHaveBeenCalled();
    });

    it('should release connection even if commit fails', async () => {
      const commitError = new Error('Commit failed');
      mockQueryRunner.commitTransaction.mockRejectedValueOnce(commitError);
      const workFn = jest.fn(async () => 'result');

      await expect(sut.do(workFn)).rejects.toThrow('Commit failed');

      expect(mockQueryRunner.release).toHaveBeenCalledTimes(1);
    });

    it('should return the value from work function', async () => {
      const expectedResult = { data: 'test', count: 42 };
      const workFn = jest.fn(async () => expectedResult);

      const result = await sut.do(workFn);

      expect(result).toEqual(expectedResult);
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
      expect(aggregateRoots).toStrictEqual([
        mockAggregateRoot1,
        mockAggregateRoot2,
      ]);
    });

    it('should not add duplicate aggregate roots', () => {
      const mockAggregateRoot = { id: '1' } as unknown as AggregateRoot<
        BaseProps,
        Audit
      >;

      sut.addAggregateRoot(mockAggregateRoot);
      sut.addAggregateRoot(mockAggregateRoot);

      const aggregateRoots = sut.getAggregateRoots();

      expect(aggregateRoots).toStrictEqual([mockAggregateRoot]);
    });

    it('should clear aggregate roots after commit', async () => {
      const mockAggregateRoot = { id: '1' } as unknown as AggregateRoot<
        BaseProps,
        Audit
      >;
      const workFn = jest.fn(async (uow) => {
        uow.addAggregateRoot(mockAggregateRoot);
        return 'result';
      });

      await sut.do(workFn);

      const aggregateRoots = sut.getAggregateRoots();
      expect(aggregateRoots).toHaveLength(0);
    });

    it('should clear aggregate roots after rollback', async () => {
      const mockAggregateRoot = { id: '1' } as unknown as AggregateRoot<
        BaseProps,
        Audit
      >;
      const workFn = jest.fn(async (uow) => {
        uow.addAggregateRoot(mockAggregateRoot);
        throw new Error('Rollback test');
      });

      await expect(sut.do(workFn)).rejects.toThrow('Rollback test');

      const aggregateRoots = sut.getAggregateRoots();
      expect(aggregateRoots).toHaveLength(0);
    });

    it('should return empty array when no aggregate roots added', () => {
      const aggregateRoots = sut.getAggregateRoots();

      expect(aggregateRoots).toEqual([]);
      expect(aggregateRoots).toHaveLength(0);
    });
  });

  describe('manager', () => {
    it('should return entity manager when transaction is started', async () => {
      const workFn = jest.fn(async (uow) => {
        const manager = uow.manager;
        expect(manager).toBe(mockEntityManager);
        return 'result';
      });

      await sut.do(workFn);
    });

    it('should throw error when accessing manager before transaction starts', () => {
      expect(() => sut.manager).toThrow('UnitOfWork has not been started');
    });

    it('should throw error when accessing manager after transaction completes', async () => {
      const workFn = jest.fn(async () => 'result');
      await sut.do(workFn);

      expect(() => sut.manager).toThrow('UnitOfWork has not been started');
    });
  });

  describe('transaction lifecycle', () => {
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
      expect(mockQueryRunner.startTransaction).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.commitTransaction).toHaveBeenCalledTimes(1);
    });

    it('should propagate release error', async () => {
      const releaseError = new Error('Release failed');
      mockQueryRunner.release.mockRejectedValueOnce(releaseError);

      const workFn = jest.fn(async () => 'result');

      await expect(sut.do(workFn)).rejects.toThrow('Release failed');
      expect(mockQueryRunner.commitTransaction).toHaveBeenCalledTimes(1);
    });

    it('should only release connection at depth 1', async () => {
      const innerWork = jest.fn(async () => 'inner');
      const outerWork = jest.fn(async (uow) => {
        await uow.do(innerWork);
        return 'outer';
      });

      await sut.do(outerWork);

      expect(mockQueryRunner.release).toHaveBeenCalledTimes(1);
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
      expect(mockQueryRunner.startTransaction).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.commitTransaction).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.rollbackTransaction).not.toHaveBeenCalled();
      expect(mockQueryRunner.release).toHaveBeenCalledTimes(1);
    });
  });

  describe('error scenarios', () => {
    it('should handle connection error', async () => {
      const connectionError = new Error('Connection failed');
      mockQueryRunner.connect.mockRejectedValueOnce(connectionError);

      const workFn = jest.fn(async () => 'result');

      await expect(sut.do(workFn)).rejects.toThrow('Connection failed');
      expect(mockQueryRunner.startTransaction).not.toHaveBeenCalled();
      expect(workFn).not.toHaveBeenCalled();
    });

    it('should handle start transaction error', async () => {
      const transactionError = new Error('Transaction start failed');
      mockQueryRunner.startTransaction.mockRejectedValueOnce(transactionError);

      const workFn = jest.fn(async () => 'result');

      await expect(sut.do(workFn)).rejects.toThrow('Transaction start failed');
      expect(workFn).not.toHaveBeenCalled();
      expect(mockQueryRunner.commitTransaction).not.toHaveBeenCalled();
    });

    it('should handle rollback error after work function error', async () => {
      const workError = new Error('Work failed');
      const rollbackError = new Error('Rollback failed');

      mockQueryRunner.rollbackTransaction.mockRejectedValueOnce(rollbackError);
      const workFn = jest.fn(async () => {
        throw workError;
      });

      await expect(sut.do(workFn)).rejects.toThrow('Rollback failed');
      expect(mockQueryRunner.release).toHaveBeenCalledTimes(1);
    });

    it('should handle error in work function and still release', async () => {
      const workError = new Error('Work error');
      const workFn = jest.fn(async () => {
        throw workError;
      });

      await expect(sut.do(workFn)).rejects.toThrow('Work error');

      expect(mockQueryRunner.rollbackTransaction).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.release).toHaveBeenCalledTimes(1);
    });

    it('should propagate commit errors and attempt rollback', async () => {
      const commitError = new Error('Commit failed');
      mockQueryRunner.commitTransaction.mockRejectedValueOnce(commitError);

      const workFn = jest.fn(async () => 'result');

      await expect(sut.do(workFn)).rejects.toThrow('Commit failed');

      expect(mockQueryRunner.rollbackTransaction).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.release).toHaveBeenCalledTimes(1);
    });
  });

  describe('integration scenarios', () => {
    it('should support using manager for database operations', async () => {
      const entity = { id: 1, name: 'test' };
      mockEntityManager.save.mockResolvedValue(entity);

      const workFn = jest.fn(async (uow) => {
        const saved = await uow.manager.save(entity);
        return saved;
      });

      const result = await sut.do(workFn);

      expect(result).toEqual(entity);
      expect(mockEntityManager.save).toHaveBeenCalledWith(entity);
      expect(mockQueryRunner.commitTransaction).toHaveBeenCalled();
    });

    it('should rollback database operations on error', async () => {
      const entity = { id: 1, name: 'test' };
      mockEntityManager.save.mockResolvedValue(entity);

      const workFn = jest.fn(async (uow) => {
        await uow.manager.save(entity);
        throw new Error('Business logic error');
      });

      await expect(sut.do(workFn)).rejects.toThrow('Business logic error');

      expect(mockEntityManager.save).toHaveBeenCalledWith(entity);
      expect(mockQueryRunner.rollbackTransaction).toHaveBeenCalled();
      expect(mockQueryRunner.commitTransaction).not.toHaveBeenCalled();
    });

    it('should allow multiple operations in a transaction', async () => {
      const entity1 = { id: 1, name: 'first' };
      const entity2 = { id: 2, name: 'second' };

      mockEntityManager.save.mockResolvedValueOnce(entity1);
      mockEntityManager.save.mockResolvedValueOnce(entity2);

      const workFn = jest.fn(async (uow) => {
        await uow.manager.save(entity1);
        await uow.manager.save(entity2);
        return 'completed';
      });

      const result = await sut.do(workFn);

      expect(result).toBe('completed');
      expect(mockEntityManager.save).toHaveBeenCalledTimes(2);
      expect(mockQueryRunner.commitTransaction).toHaveBeenCalledTimes(1);
    });

    it('should work with aggregate roots and database operations together', async () => {
      const entity = { id: 1, name: 'test' };
      const aggregateRoot = { id: 'agg-1' } as unknown as AggregateRoot<
        BaseProps,
        Audit
      >;

      mockEntityManager.save.mockResolvedValue(entity);

      const workFn = jest.fn(async (uow) => {
        uow.addAggregateRoot(aggregateRoot);
        await uow.manager.save(entity);
        return 'success';
      });

      await sut.do(workFn);

      expect(mockEntityManager.save).toHaveBeenCalledWith(entity);
      expect(mockQueryRunner.commitTransaction).toHaveBeenCalled();
      expect(sut.getAggregateRoots()).toHaveLength(0);
    });
  });

  describe('edge cases', () => {
    it('should handle work function returning null', async () => {
      const workFn = jest.fn(async () => null);

      const result = await sut.do(workFn);

      expect(result).toBeNull();
      expect(mockQueryRunner.commitTransaction).toHaveBeenCalled();
    });

    it('should handle work function returning undefined', async () => {
      const workFn = jest.fn(async () => undefined);

      const result = await sut.do(workFn);

      expect(result).toBeUndefined();
      expect(mockQueryRunner.commitTransaction).toHaveBeenCalled();
    });

    it('should maintain query runner reference during nested calls', async () => {
      let firstRunner: any;
      let secondRunner: any;

      const innerWork = jest.fn(async (uow) => {
        secondRunner = (uow as any).queryRunner;
        return 'inner';
      });

      const outerWork = jest.fn(async (uow) => {
        firstRunner = (uow as any).queryRunner;
        await uow.do(innerWork);
        return 'outer';
      });

      await sut.do(outerWork);

      expect(firstRunner).toBe(secondRunner);
      expect(firstRunner).toBe(mockQueryRunner);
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

    it('should publish events before commit', async () => {
      const mockAggregateRoot = { id: '1' } as unknown as AggregateRoot<
        BaseProps,
        Audit
      >;
      const callOrder: string[] = [];

      mockEventDispatcher.publish.mockImplementation(() => {
        callOrder.push('publish');
        return Promise.resolve();
      });

      mockQueryRunner.commitTransaction.mockImplementation(() => {
        callOrder.push('commit');
        return Promise.resolve();
      });

      const workFn = jest.fn(async (uow) => {
        uow.addAggregateRoot(mockAggregateRoot);
        return 'success';
      });

      await sut.do(workFn);

      expect(callOrder).toEqual(['publish', 'commit']);
    });

    it('should not publish events when transaction rolls back', async () => {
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

    it('should only publish events at depth 1 (outermost transaction)', async () => {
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

      // Events should be published only once, at the end of outermost transaction
      expect(mockEventDispatcher.publish).toHaveBeenCalledTimes(2);
      expect(mockEventDispatcher.publish).toHaveBeenCalledWith(
        mockAggregateRoot1,
      );
      expect(mockEventDispatcher.publish).toHaveBeenCalledWith(
        mockAggregateRoot2,
      );
    });

    it('should handle event dispatcher errors and rollback transaction', async () => {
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

      expect(mockQueryRunner.rollbackTransaction).toHaveBeenCalledTimes(1);
      expect(mockQueryRunner.commitTransaction).not.toHaveBeenCalled();
    });

    it('should not publish events when no aggregate roots are added', async () => {
      const workFn = jest.fn(async () => 'success');

      await sut.do(workFn);

      expect(mockEventDispatcher.publish).not.toHaveBeenCalled();
    });
  });
});
