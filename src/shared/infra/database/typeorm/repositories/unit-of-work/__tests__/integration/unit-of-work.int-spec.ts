import { EventDispatcher } from '@/shared/domain/events/event-dispatcher';
import { EventEmitter } from '@/shared/domain/events/event-emitter';
import { PlanSchema } from '@/shared/infra/database/typeorm/schemas/plan.schema';
import { setupTesting } from '@/shared/infra/database/typeorm/testing/config-typeorm-module-tests';
import { PlanSchemaDataBuilder } from '@/shared/infra/database/typeorm/testing/schemas-data-builder';
import { TestingModule } from '@nestjs/testing';
import { Repository } from 'typeorm';
import { UnitOfWorkTypeOrm } from '../../unit-of-work-typeorm';

describe('UnitOfWorkTypeOrm integration tests', () => {
  let sut: UnitOfWorkTypeOrm;
  let eventDispatcher: EventDispatcher;
  let eventEmitter: EventEmitter;
  let testingModule: TestingModule;
  let planRepository: Repository<PlanSchema>;

  beforeAll(async () => {
    const { module, repositories } = await setupTesting({
      module: {
        schemas: [PlanSchema],
      },
    });

    testingModule = module;
    planRepository = repositories[0];

    eventEmitter = new EventEmitter();
    eventDispatcher = new EventDispatcher(eventEmitter);
    sut = new UnitOfWorkTypeOrm(eventDispatcher);
  }, 30000);

  afterAll(async () => {
    await testingModule.close();
  });

  beforeEach(async () => {
    await planRepository.deleteAll();
    eventEmitter = new EventEmitter();
    eventDispatcher = new EventDispatcher(eventEmitter);
    sut = new UnitOfWorkTypeOrm(eventDispatcher);
  });

  describe('transactions with database operations', () => {
    it('should commit database changes when transaction completes successfully', async () => {
      const plan = PlanSchemaDataBuilder({
        name: 'Success Plan',
        description: 'Should be committed',
        price: 100.0,
      });

      await sut.do(async () => {
        await planRepository.save(plan);
      });

      // Verify data was persisted
      const savedPlan = await planRepository.findOne({
        where: { name: 'Success Plan' },
      });

      expect(savedPlan).toBeDefined();
      expect(savedPlan?.description).toBe('Should be committed');
      expect(savedPlan?.price).toBe(100.0);
    });

    it('should rollback database changes when transaction fails', async () => {
      const plan = PlanSchemaDataBuilder({
        name: 'Rollback Plan',
        description: 'Should be rolled back',
        price: 50.0,
      });

      await expect(
        sut.do(async () => {
          await planRepository.save(plan);
          throw new Error('Transaction failed intentionally');
        }),
      ).rejects.toThrow('Transaction failed intentionally');

      // Verify data was NOT persisted (rolled back)
      const savedPlan = await planRepository.findOne({
        where: { name: 'Rollback Plan' },
      });

      expect(savedPlan).toBeNull();
    });

    it('should rollback all changes on error even after multiple saves', async () => {
      const plan1 = PlanSchemaDataBuilder({
        name: 'Plan 1',
        description: 'First plan',
        price: 10.0,
      });

      const plan2 = PlanSchemaDataBuilder({
        name: 'Plan 2',
        description: 'Second plan',
        price: 20.0,
      });

      await expect(
        sut.do(async () => {
          await planRepository.save(plan1);
          await planRepository.save(plan2);
          throw new Error('Intentional error after multiple saves');
        }),
      ).rejects.toThrow('Intentional error after multiple saves');

      // Verify BOTH plans were rolled back
      const plansCount = await planRepository.count();
      expect(plansCount).toBe(0);

      const plan1Found = await planRepository.findOne({
        where: { name: 'Plan 1' },
      });
      const plan2Found = await planRepository.findOne({
        where: { name: 'Plan 2' },
      });

      expect(plan1Found).toBeNull();
      expect(plan2Found).toBeNull();
    });

    it('should support nested transactions with rollback on inner error', async () => {
      const outerPlan = PlanSchemaDataBuilder({
        name: 'Outer Plan',
        description: 'Outer transaction',
        price: 100.0,
      });

      const innerPlan = PlanSchemaDataBuilder({
        name: 'Inner Plan',
        description: 'Inner transaction',
        price: 50.0,
      });

      await expect(
        sut.do(async (outerUow) => {
          await planRepository.save(outerPlan);

          // Nested transaction
          await outerUow.do(async () => {
            await planRepository.save(innerPlan);
            throw new Error('Nested transaction failed');
          });
        }),
      ).rejects.toThrow('Nested transaction failed');

      // Verify BOTH operations were rolled back due to nested error
      const plansCount = await planRepository.count();
      expect(plansCount).toBe(0);

      const outerFound = await planRepository.findOne({
        where: { name: 'Outer Plan' },
      });
      const innerFound = await planRepository.findOne({
        where: { name: 'Inner Plan' },
      });

      expect(outerFound).toBeNull();
      expect(innerFound).toBeNull();
    });

    it('should successfully commit nested transactions when all succeed', async () => {
      const outerPlan = PlanSchemaDataBuilder({
        name: 'Outer Success',
        description: 'Outer committed',
        price: 100.0,
      });

      const innerPlan = PlanSchemaDataBuilder({
        name: 'Inner Success',
        description: 'Inner committed',
        price: 50.0,
      });

      await sut.do(async (outerUow) => {
        await planRepository.save(outerPlan);

        // Nested transaction that succeeds
        await outerUow.do(async () => {
          await planRepository.save(innerPlan);
        });
      });

      // Verify BOTH operations were committed
      const plansCount = await planRepository.count();
      expect(plansCount).toBe(2);

      const outerFound = await planRepository.findOne({
        where: { name: 'Outer Success' },
      });
      const innerFound = await planRepository.findOne({
        where: { name: 'Inner Success' },
      });

      expect(outerFound).toBeDefined();
      expect(outerFound?.description).toBe('Outer committed');
      expect(innerFound).toBeDefined();
      expect(innerFound?.description).toBe('Inner committed');
    });

    it('should handle sequential transactions independently', async () => {
      // First transaction
      const plan1 = PlanSchemaDataBuilder({
        name: 'Sequential 1',
        description: 'First',
        price: 10.0,
      });

      await sut.do(async () => {
        await planRepository.save(plan1);
      });

      let plansCount = await planRepository.count();
      expect(plansCount).toBe(1);

      // Reset UOW for second transaction
      eventEmitter = new EventEmitter();
      eventDispatcher = new EventDispatcher(eventEmitter);
      sut = new UnitOfWorkTypeOrm(eventDispatcher);

      // Second transaction - fails
      const plan2 = PlanSchemaDataBuilder({
        name: 'Sequential 2',
        description: 'Second',
        price: 20.0,
      });

      await expect(
        sut.do(async () => {
          await planRepository.save(plan2);
          throw new Error('Second transaction error');
        }),
      ).rejects.toThrow('Second transaction error');

      // Verify only first plan exists
      plansCount = await planRepository.count();
      expect(plansCount).toBe(1);

      const plan2Found = await planRepository.findOne({
        where: { name: 'Sequential 2' },
      });
      expect(plan2Found).toBeNull();

      const plan1Found = await planRepository.findOne({
        where: { name: 'Sequential 1' },
      });
      expect(plan1Found).toBeDefined();
    });
  });
});
