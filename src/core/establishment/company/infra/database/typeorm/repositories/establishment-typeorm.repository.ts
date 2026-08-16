import { Establishment } from '@/core/establishment/company/domain/entities/establishment.aggregate';
import {
  EstablishmentRepository,
  ExpiredSuspension,
} from '@/core/establishment/company/domain/repositories/establishment.repository';
import { EstablishmentTypeOrmRepositoryMapper } from '@/core/establishment/company/infra/database/typeorm/repositories/establishment-typeorm-repository.mapper';
import { EstablishmentThemeSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment-theme.schema';
import { EstablishmentSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment.schema';
import { FontSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/font.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsRelations, Repository } from 'typeorm';

class FontNotFoundError extends Error {
  constructor(readonly fontName: string) {
    super(`Font "${fontName}" was not found`);
    this.name = 'ConflictError';
  }
}

class ThemeNotFoundError extends Error {
  constructor(readonly fontName: string) {
    super(`Theme was not found`);
    this.name = 'ConflictError';
  }
}

export class EstablishmentTypeOrmRepository implements EstablishmentRepository {
  constructor(
    @InjectRepository(EstablishmentSchema)
    private readonly establishmentRepository: Repository<EstablishmentSchema>,
    @InjectRepository(FontSchema)
    private readonly fontRepository: Repository<FontSchema>,
    @InjectRepository(EstablishmentThemeSchema)
    private readonly themeRepository: Repository<EstablishmentThemeSchema>,
  ) {}

  async findById(id: Id): Promise<Establishment | null> {
    const establishmentSchema = await this.establishmentRepository.findOne({
      relations: this.getRelations(),
      where: {
        id: id.value,
      },
    });

    if (!establishmentSchema) return null;

    return EstablishmentTypeOrmRepositoryMapper.toEntity(establishmentSchema);
  }

  async create(aggregate: Establishment): Promise<void> {
    const font = await this.fontRepository.findOne({
      select: ['id'],
      where: { name: aggregate.theme.font.name },
    });

    if (!font) {
      throw new FontNotFoundError(aggregate.theme.font.name);
    }

    const establishmentSchema = EstablishmentTypeOrmRepositoryMapper.toSchema(
      aggregate,
      font.id,
    );

    await this.establishmentRepository.save(establishmentSchema);
  }

  async update(aggregate: Establishment): Promise<void> {
    const font = await this.fontRepository.findOne({
      select: ['id'],
      where: { name: aggregate.theme.font.name },
    });

    if (!font) {
      throw new FontNotFoundError(aggregate.theme.font.name);
    }
    const theme = await this.themeRepository.findOne({
      select: ['id'],
      where: { establishment: { id: aggregate.id.value } },
    });

    if (!theme) {
      throw new ThemeNotFoundError(aggregate.theme.font.name);
    }

    const establishmentSchema = EstablishmentTypeOrmRepositoryMapper.toSchema(
      aggregate,
      font.id,
      theme.id,
    );

    await this.establishmentRepository.save(establishmentSchema);
  }

  async trySuspend(
    id: Id,
    suspendedAt: Date,
    expiresAt: Date,
  ): Promise<boolean> {
    const result = await this.establishmentRepository
      .createQueryBuilder()
      .update(EstablishmentSchema)
      .set({ suspendedAt, suspensionExpiresAt: expiresAt })
      .where('id = :id', { id: id.value })
      .andWhere('suspended_at IS NULL')
      .execute();

    return (result.affected ?? 0) > 0;
  }

  async tryRemoveSuspension(id: Id): Promise<boolean> {
    const result = await this.establishmentRepository
      .createQueryBuilder()
      .update(EstablishmentSchema)
      .set({ suspendedAt: null, suspensionExpiresAt: null })
      .where('id = :id', { id: id.value })
      .andWhere('suspended_at IS NOT NULL')
      .execute();

    return (result.affected ?? 0) > 0;
  }

  async tryExpireDueSuspensions(): Promise<ExpiredSuspension[]> {
    const result = await this.establishmentRepository
      .createQueryBuilder()
      .update(EstablishmentSchema)
      .set({ suspendedAt: null, suspensionExpiresAt: null })
      .where('suspended_at IS NOT NULL')
      .andWhere('suspension_expires_at <= :now', { now: new Date() })
      .returning(['id'])
      .execute();

    const rows = (result.raw as { id: string }[]) ?? [];

    return rows.map((row) => ({ establishmentId: Id.ensure(row.id) }));
  }

  async tryDeactivate(id: Id, deactivatedAt: Date): Promise<boolean> {
    const result = await this.establishmentRepository
      .createQueryBuilder()
      .update(EstablishmentSchema)
      .set({ deactivatedAt })
      .where('id = :id', { id: id.value })
      .andWhere('deactivated_at IS NULL')
      .execute();

    return (result.affected ?? 0) > 0;
  }

  async tryStartReactivation(
    id: Id,
    token: string,
    tokenCreatedAt: Date,
    requestedAt: Date,
  ): Promise<boolean> {
    const result = await this.establishmentRepository
      .createQueryBuilder()
      .update(EstablishmentSchema)
      .set({
        reactivationToken: token,
        reactivationTokenCreatedAt: tokenCreatedAt,
        reactivationRequestedAt: requestedAt,
      })
      .where('id = :id', { id: id.value })
      .andWhere('deactivated_at IS NOT NULL')
      .execute();

    return (result.affected ?? 0) > 0;
  }

  async tryConsumeReactivationToken(
    id: Id,
    token: string,
    cutoff: Date,
  ): Promise<boolean> {
    const result = await this.establishmentRepository
      .createQueryBuilder()
      .update(EstablishmentSchema)
      .set({ reactivationToken: null, reactivationTokenCreatedAt: null })
      .where('id = :id', { id: id.value })
      .andWhere('reactivation_token = :token', { token })
      .andWhere('reactivation_token_created_at > :cutoff', { cutoff })
      .execute();

    return (result.affected ?? 0) > 0;
  }

  async tryCompleteReactivation(
    id: Id,
    subscriptionId: string,
    nextDueDate: Date,
  ): Promise<boolean> {
    const result = await this.establishmentRepository
      .createQueryBuilder()
      .update(EstablishmentSchema)
      .set({
        deactivatedAt: null,
        reactivationRequestedAt: null,
        subscriptionId,
        nextDueDate,
      })
      .where('id = :id', { id: id.value })
      .andWhere('deactivated_at IS NOT NULL')
      .execute();

    return (result.affected ?? 0) > 0;
  }

  private getRelations(): FindOptionsRelations<EstablishmentSchema> {
    return {
      openingHours: {
        weekday: true,
        createdBy: true,
        updatedBy: true,
        deletedBy: true,
      },
      city: {
        state: true,
      },
      plan: true,
      theme: {
        font: true,
      },
    };
  }
}
