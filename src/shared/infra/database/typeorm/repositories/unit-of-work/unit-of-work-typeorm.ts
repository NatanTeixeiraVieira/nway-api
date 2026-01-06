import { AggregateRoot } from '@/shared/domain/entities/aggregate-root';
import { Audit, BaseProps } from '@/shared/domain/entities/entity';
import { EventDispatcher } from '@/shared/domain/events/event-dispatcher';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Injectable, Scope } from '@nestjs/common';
import { DataSource, EntityManager, QueryRunner } from 'typeorm';

type AggregateRoots = AggregateRoot<BaseProps, Audit>;

@Injectable({ scope: Scope.REQUEST })
export class UnitOfWorkTypeOrm implements UnitOfWork {
  private queryRunner: QueryRunner | null = null;
  private readonly aggregateRoots: Set<AggregateRoots> =
    new Set<AggregateRoots>();
  private depth = 0;

  constructor(
    private readonly dataSource: DataSource,
    private readonly eventDispatcher: EventDispatcher,
  ) {}

  async do<T>(workFn: (uow: UnitOfWork) => Promise<T>): Promise<T> {
    try {
      await this.start();

      const result = await workFn(this);
      await this.finish();
      return result;
    } catch (error) {
      await this.rollback();
      throw error;
    } finally {
      await this.release();
    }
  }

  addAggregateRoot(aggregateRoot: AggregateRoot<BaseProps, Audit>): void {
    this.aggregateRoots.add(aggregateRoot);
  }

  getAggregateRoots(): AggregateRoot<BaseProps, Audit>[] {
    return Array.from(this.aggregateRoots);
  }

  get manager(): EntityManager {
    this.ensureStarted();
    return this.queryRunner!.manager;
  }

  private async finish() {
    if (this.depth !== 1) return;

    const aggregateRoots = [...this.getAggregateRoots()];

    for (const aggregateRoot of aggregateRoots) {
      await this.eventDispatcher.publish(aggregateRoot);
    }

    await this.commit();
  }

  private async start(): Promise<void> {
    this.depth++;

    if (this.depth !== 1) return;

    this.queryRunner = this.dataSource.createQueryRunner();
    await this.queryRunner.connect();
    await this.queryRunner.startTransaction();
  }

  private async commit(): Promise<void> {
    if (this.depth !== 1) return;

    this.ensureStarted();
    await this.queryRunner!.commitTransaction();
    this.aggregateRoots.clear();
  }

  private async rollback(): Promise<void> {
    if (this.depth !== 1) return;

    this.ensureStarted();
    await this.queryRunner!.rollbackTransaction();
    this.aggregateRoots.clear();
  }

  private async release(): Promise<void> {
    try {
      if (this.depth === 1 && this.queryRunner) {
        await this.queryRunner.release();
        this.queryRunner = null;
      }
    } finally {
      this.depth--;
    }
  }

  private ensureStarted() {
    if (!this.queryRunner) {
      throw new Error('UnitOfWork has not been started');
    }
  }
}
