import {
  SearchEstablishmentsOptions,
  SuperAdminEstablishmentDetail,
  SuperAdminEstablishmentListItem,
  SuperAdminEstablishmentQuery,
} from '@/core/super-admin/establishment/application/queries/super-admin-establishment.query';
import { Role } from '@/shared/domain/auth/roles/roles';
import { EstablishmentSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment.schema';
import {
  Pagination,
  PaginationParams,
} from '@/shared/application/outputs/pagination';
import { Id } from '@/shared/domain/vos/id.vo';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class SuperAdminEstablishmentTypeOrmQuery implements SuperAdminEstablishmentQuery {
  constructor(
    @InjectRepository(EstablishmentSchema)
    private readonly establishmentQuery: Repository<EstablishmentSchema>,
  ) {}

  async findAllPaginated(
    options: SearchEstablishmentsOptions,
    pagination: PaginationParams,
  ): Promise<Pagination<SuperAdminEstablishmentListItem>> {
    // "ESTABLISHMENT_ADMIN" is a single global role row (its establishment_id
    // column is NULL by design), so it can't be joined on e.id — only the
    // collaborator is establishment-scoped.
    const queryBuilder = this.establishmentQuery
      .createQueryBuilder('e')
      .leftJoin('roles', 'r', 'r.name = :adminRoleName', {
        adminRoleName: Role.ESTABLISHMENT_ADMIN,
      })
      .leftJoin(
        'collaborators',
        'c',
        'c.role_id = r.id AND c.establishment_id = e.id',
      )
      .select([
        'e.id AS id',
        'e.name AS name',
        'c.email AS email',
        'e.cnpj AS cnpj',
        'e.createdAt AS "createdAt"',
        'e.active AS active',
        'e.suspendedAt AS "suspendedAt"',
        'e.suspensionExpiresAt AS "suspensionExpiresAt"',
        'e.deactivatedAt AS "deactivatedAt"',
        'e.reactivationRequestedAt AS "reactivationRequestedAt"',
      ])
      .orderBy('e.createdAt', 'DESC');

    if (options.search) {
      queryBuilder.andWhere(
        '(e.name ILIKE :search OR c.email ILIKE :search OR e.cnpj ILIKE :search)',
        { search: `%${options.search}%` },
      );
    }

    const { page, limit } = pagination;
    const safePage = Math.max(page, 1);
    const itemsPerPage = Math.min(Math.max(limit, 1), 100);
    const skip = (safePage - 1) * itemsPerPage;

    const totalItems = await queryBuilder.getCount();
    const rows = await queryBuilder
      .offset(skip)
      .limit(itemsPerPage)
      .getRawMany();

    return {
      items: rows.map((row) => this.toListItem(row)),
      meta: {
        totalItems,
        currentPage: safePage,
        itemCount: rows.length,
        itemsPerPage,
        totalPages: Math.ceil(totalItems / itemsPerPage),
      },
    };
  }

  async findDetailById(id: Id): Promise<SuperAdminEstablishmentDetail | null> {
    const row = await this.establishmentQuery
      .createQueryBuilder('e')
      .leftJoin('roles', 'r', 'r.name = :adminRoleName', {
        adminRoleName: Role.ESTABLISHMENT_ADMIN,
      })
      .leftJoin(
        'collaborators',
        'c',
        'c.role_id = r.id AND c.establishment_id = e.id',
      )
      .select([
        'e.id AS id',
        'e.name AS name',
        'c.email AS email',
        'e.cnpj AS cnpj',
        'e.createdAt AS "createdAt"',
        'e.active AS active',
        'e.suspendedAt AS "suspendedAt"',
        'e.suspensionExpiresAt AS "suspensionExpiresAt"',
        'e.deactivatedAt AS "deactivatedAt"',
        'e.reactivationRequestedAt AS "reactivationRequestedAt"',
      ])
      .where('e.id = :id', { id: id.value })
      .getRawOne();

    if (!row) return null;

    const [{ count: productsCount }] = await this.establishmentQuery.manager
      .createQueryBuilder()
      .select('COUNT(*)', 'count')
      .from('products', 'p')
      .where('p.establishment_id = :id', { id: id.value })
      .getRawMany();

    const [{ count: ordersCount }] = await this.establishmentQuery.manager
      .createQueryBuilder()
      .select('COUNT(*)', 'count')
      .from('orders', 'o')
      .where('o.establishment_id = :id', { id: id.value })
      .getRawMany();

    return {
      ...this.toListItem(row),
      productsCount: Number(productsCount),
      ordersCount: Number(ordersCount),
    };
  }

  private toListItem(row: {
    id: string;
    name: string;
    email: string | null;
    cnpj: string;
    createdAt: Date;
    active: boolean | null;
    suspendedAt: Date | null;
    suspensionExpiresAt: Date | null;
    deactivatedAt: Date | null;
    reactivationRequestedAt: Date | null;
  }): SuperAdminEstablishmentListItem {
    const isCurrentlySuspended =
      !!row.suspendedAt &&
      (!row.suspensionExpiresAt || row.suspensionExpiresAt > new Date());

    return {
      id: row.id,
      name: row.name,
      email: row.email,
      cnpj: row.cnpj,
      createdAt: row.createdAt,
      active: !!row.active,
      suspended: isCurrentlySuspended,
      suspensionExpiresAt: row.suspensionExpiresAt,
      deactivated: !!row.deactivatedAt,
      reactivationPending: !!row.deactivatedAt && !!row.reactivationRequestedAt,
    };
  }
}
