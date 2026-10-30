import { AcquireEditLockUseCase } from '@/core/establishment/edit-lock/application/usecases/acquire-edit-lock/acquire-edit-lock.usecase';
import { EditLockResourceTypes } from '@/core/establishment/edit-lock/domain/repositories/edit-lock.repository';
import { EditLockTypeOrmRepository } from '@/core/establishment/edit-lock/infra/database/typeorm/repositories/edit-lock-typeorm.repository';
import { EditLockSchema } from '@/core/establishment/edit-lock/infra/database/typeorm/schemas/edit-lock.schema';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { Id } from '@/shared/domain/vos/id.vo';
import {
  createBarrier,
  pauseAfter,
} from '@/shared/infra/testing/integration/barrier';
import {
  createEstablishmentFixture,
  EstablishmentFixture,
  removeEstablishmentFixture,
} from '@/shared/infra/testing/integration/establishment-fixture';
import {
  closeIntegrationDataSource,
  getIntegrationDataSource,
} from '@/shared/infra/testing/integration/integration-data-source';
import { randomUUID } from 'node:crypto';
import { DataSource } from 'typeorm';

const ITERATIONS = 20;

describe('Edit lock acquisition under concurrency (integration)', () => {
  let dataSource: DataSource;
  let fixture: EstablishmentFixture;

  beforeAll(async () => {
    dataSource = await getIntegrationDataSource();
    fixture = await createEstablishmentFixture(dataSource);
  });

  afterAll(async () => {
    if (fixture) {
      await dataSource.query(
        `DELETE FROM edit_locks WHERE establishment_id = $1`,
        [fixture.establishmentId],
      );
      await removeEstablishmentFixture(dataSource, fixture);
    }
    await closeIntegrationDataSource();
  });

  const loggedUserService = (): LoggedUserService =>
    ({
      getLoggedUser: (context: string) => ({
        context: context ?? Contexts.COLLABORATOR,
        id: fixture.collaboratorId,
        establishmentId: Id.ensure(fixture.establishmentId),
        roleName: 'ESTABLISHMENT_ADMIN',
        isEnabled: true,
        permissions: [],
      }),
      setLoggedUser: jest.fn(),
    }) as unknown as LoggedUserService;

  // Both tabs read before either writes: with the atomic upsert the read is
  // the write itself (tryAcquire), so the barrier opens after both upserts;
  // a read-then-write implementation would instead pause after both lookups
  // and let both tabs through.
  const makeAcquire = (barrier: () => Promise<void>) =>
    new AcquireEditLockUseCase(
      pauseAfter(
        new EditLockTypeOrmRepository(dataSource.getRepository(EditLockSchema)),
        ['tryAcquire', 'findActiveHolder'],
        barrier,
      ),
      loggedUserService(),
    );

  it('lets exactly one of two tabs take the same item', async () => {
    for (let i = 0; i < ITERATIONS; i++) {
      const productId = randomUUID();
      const barrier = createBarrier(2);
      const sessions = [randomUUID(), randomUUID()];

      const results = await Promise.all(
        sessions.map((sessionId) =>
          makeAcquire(barrier).execute({
            resourceType: EditLockResourceTypes.PRODUCT,
            resourceId: productId,
            sessionId,
          }),
        ),
      );

      const winners = results.filter((result) => result.acquired);
      expect(winners).toHaveLength(1);

      const rows: { session_id: string }[] = await dataSource.query(
        `SELECT session_id FROM edit_locks
         WHERE establishment_id = $1 AND resource_type = $2 AND resource_id = $3`,
        [fixture.establishmentId, EditLockResourceTypes.PRODUCT, productId],
      );
      expect(rows).toHaveLength(1);

      const winnerSession = sessions[results.findIndex((r) => r.acquired)];
      expect(rows[0].session_id).toBe(winnerSession);
    }
  });
});
