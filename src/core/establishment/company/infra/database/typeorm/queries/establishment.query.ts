import {
  EstablishmentCoordinates,
  EstablishmentQuery,
  EstablishmentSettings,
  FindAllFonts,
  FindAllOpeningHours,
  FindAllOpeningHoursOptions,
  FindEstablishmentBySlug,
  FindFontById,
  FindWeekday,
  PersonalizationSettings,
  SearchEstablishmentsItem,
  SearchEstablishmentsOptions,
} from '@/core/establishment/company/application/queries/establishment.query';
import { EstablishmentSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment.schema';
import { FontSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/font.schema';
import { OpeningHourSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/opening-hour.schema';
import { WeekdaySchema } from '@/core/establishment/company/infra/database/typeorm/schemas/weekday.schema';
import {
  Pagination,
  PaginationParams,
} from '@/shared/application/outputs/pagination';
import { Id } from '@/shared/domain/vos/id.vo';
import { paginate } from '@/shared/infra/database/typeorm/helpers/pagination';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export class EstablishmentTypeOrmQuery implements EstablishmentQuery {
  constructor(
    @InjectRepository(EstablishmentSchema)
    private readonly establishmentQuery: Repository<EstablishmentSchema>,
    @InjectRepository(FontSchema)
    private readonly fontQuery: Repository<FontSchema>,
    @InjectRepository(WeekdaySchema)
    private readonly weekdayQuery: Repository<WeekdaySchema>,
    @InjectRepository(OpeningHourSchema)
    private readonly openingHourQuery: Repository<OpeningHourSchema>,
  ) {}

  // NOTE (RF020): o texto original da RF pede apenas busca por nome. O filtro
  // de Cidade/Estado foi adicionado porque, sem escopo geográfico, este
  // endpoint listaria todos os estabelecimentos do país por padrão — não é
  // uma experiência de navegação usável para um visitante público/anônimo.
  // As opções de Estado/Cidade do filtro vêm dos endpoints /reference já
  // existentes (lista completa, não restrita a quem já tem estabelecimento);
  // esta query aqui é quem de fato filtra os estabelecimentos pelo
  // stateId/cityId escolhido.
  async searchEstablishments(
    options: SearchEstablishmentsOptions,
    pagination: PaginationParams,
  ): Promise<Pagination<SearchEstablishmentsItem>> {
    const queryBuilder = this.establishmentQuery
      .createQueryBuilder('e')
      .leftJoin('e.city', 'city')
      .leftJoin('city.state', 'state')
      .select([
        'e.id',
        'e.name',
        'e.slug',
        'e.description',
        'e.logoImagePath',
        'city.id',
        'city.name',
        'state.id',
        'state.name',
        'state.uf',
      ])
      .where('e.active = :active', { active: true })
      .andWhere('(e.suspendedAt IS NULL OR e.suspensionExpiresAt <= :now)', {
        now: new Date(),
      })
      .andWhere('e.deactivatedAt IS NULL');

    if (options.search) {
      queryBuilder.andWhere(
        '(e.name ILIKE :search OR e.description ILIKE :search)',
        { search: `%${options.search}%` },
      );
    }

    if (options.stateId) {
      queryBuilder.andWhere('state.id = :stateId', {
        stateId: options.stateId,
      });
    }

    if (options.cityId) {
      queryBuilder.andWhere('city.id = :cityId', { cityId: options.cityId });
    }

    queryBuilder.orderBy('e.name', 'ASC');

    const paginated = await paginate(queryBuilder, pagination);

    const establishmentIds = paginated.items.map((item) => item.id);

    const openingHours = establishmentIds.length
      ? await this.openingHourQuery
          .createQueryBuilder('oh')
          .leftJoin('oh.weekday', 'weekday')
          .leftJoin('oh.establishment', 'establishment')
          .select([
            'oh.id',
            'oh.startTime',
            'oh.endTime',
            'weekday.id',
            'establishment.id',
          ])
          .where('establishment.id IN (:...establishmentIds)', {
            establishmentIds,
          })
          .getMany()
      : [];

    const openingHoursByEstablishmentId = new Map<
      string,
      { weekdayId: string; startTime: string; endTime: string }[]
    >();

    for (const openingHour of openingHours) {
      const establishmentId = openingHour.establishment.id;
      const windows = openingHoursByEstablishmentId.get(establishmentId) ?? [];
      windows.push({
        weekdayId: openingHour.weekday.id,
        startTime: openingHour.startTime,
        endTime: openingHour.endTime,
      });
      openingHoursByEstablishmentId.set(establishmentId, windows);
    }

    return {
      items: paginated.items.map((item) => ({
        id: item.id,
        name: item.name,
        slug: item.slug,
        description: item.description,
        logoImagePath: item.logoImagePath,
        city: { id: item.city.id, name: item.city.name },
        state: {
          id: item.city.state.id,
          name: item.city.state.name,
          uf: item.city.state.uf,
        },
        openingHours: openingHoursByEstablishmentId.get(item.id) ?? [],
      })),
      meta: paginated.meta,
    };
  }

  async findWeekdayById(weekdayId: Id): Promise<FindWeekday | null> {
    const weekday = await this.weekdayQuery.findOne({
      select: ['id', 'name', 'shortName'],
      where: { id: weekdayId.value },
    });

    if (!weekday) return null;

    return { id: weekday.id, name: weekday.name, shortName: weekday.shortName };
  }

  async findAllOpeningHours(
    options: FindAllOpeningHoursOptions,
  ): Promise<[FindAllOpeningHours[], number]> {
    const [weekdays, totalItems] = await this.weekdayQuery
      .createQueryBuilder('w')
      .leftJoinAndSelect(
        'w.openingHours',
        'oh',
        'oh.establishment.id = :establishmentId',
        { establishmentId: options.establishmentId.value },
      )
      .orderBy('w.sortOrder', 'ASC')
      .addOrderBy('oh.startTime', 'ASC')
      .getManyAndCount();

    return [
      weekdays.map(({ openingHours, ...rest }) => ({
        ...rest,
        openingHours: openingHours.map(({ startTime, endTime, ...rest }) => ({
          ...rest,
          startDate: startTime,
          endDate: endTime,
        })),
      })),
      totalItems,
    ];
  }

  async cnpjExists(cnpj: string): Promise<boolean> {
    return await this.establishmentQuery
      .createQueryBuilder('e')
      .where('e.cnpj = :cnpj', { cnpj })
      .andWhere('e.active = :active', { active: true })
      .andWhere('(e.suspendedAt IS NULL OR e.suspensionExpiresAt <= :now)', {
        now: new Date(),
      })
      .andWhere('e.deactivatedAt IS NULL')
      .getExists();
  }

  async slugExists(slug: string): Promise<boolean> {
    return await this.establishmentQuery
      .createQueryBuilder('e')
      .where('e.slug = :slug', { slug })
      .andWhere('e.active = :active', { active: true })
      .andWhere('(e.suspendedAt IS NULL OR e.suspensionExpiresAt <= :now)', {
        now: new Date(),
      })
      .andWhere('e.deactivatedAt IS NULL')
      .getExists();
  }

  async findBySlug(slug: string): Promise<FindEstablishmentBySlug | null> {
    const establishment = await this.establishmentQuery.findOne({
      relations: {
        theme: {
          font: true,
        },
      },
      select: {
        id: true,
        name: true,
        description: true,
        logoImagePath: true,
        faviconImagePath: true,
        showRelatedProducts: true,
        active: true,
        suspendedAt: true,
        suspensionExpiresAt: true,
        deactivatedAt: true,
        theme: {
          primaryColor: true,
          secondaryColor: true,
          accentColor: true,
          backgroundColor: true,
          surfaceColor: true,
          textPrimaryColor: true,
          textSecondaryColor: true,
          baseFontSize: true,
          font: { id: true, name: true },
        },
      },
      where: { slug },
    });

    const isCurrentlySuspended =
      !!establishment?.suspendedAt &&
      (!establishment.suspensionExpiresAt ||
        establishment.suspensionExpiresAt > new Date());

    if (
      !establishment ||
      !establishment.active ||
      isCurrentlySuspended ||
      establishment.deactivatedAt
    ) {
      return null;
    }

    const openingHours = await this.openingHourQuery
      .createQueryBuilder('oh')
      .leftJoin('oh.weekday', 'weekday')
      .leftJoin('oh.establishment', 'establishment')
      .select(['oh.id', 'oh.startTime', 'oh.endTime', 'weekday.id'])
      .where('establishment.id = :establishmentId', {
        establishmentId: establishment.id,
      })
      .getMany();

    return {
      id: establishment.id,
      name: establishment.name,
      description: establishment.description,
      logoImagePath: establishment.logoImagePath,
      faviconImagePath: establishment.faviconImagePath,
      showRelatedProducts: establishment.showRelatedProducts,
      theme: establishment.theme
        ? {
            primaryColor: establishment.theme.primaryColor,
            secondaryColor: establishment.theme.secondaryColor,
            accentColor: establishment.theme.accentColor,
            backgroundColor: establishment.theme.backgroundColor,
            surfaceColor: establishment.theme.surfaceColor,
            textPrimaryColor: establishment.theme.textPrimaryColor,
            textSecondaryColor: establishment.theme.textSecondaryColor,
            fontName: establishment.theme.font.name,
            baseFontSize: establishment.theme.baseFontSize,
          }
        : null,
      openingHours: openingHours.map((window) => ({
        weekdayId: window.weekday.id,
        startTime: window.startTime,
        endTime: window.endTime,
      })),
    };
  }

  async findLatLngById(
    establishmentId: Id,
  ): Promise<EstablishmentCoordinates | null> {
    const establishment = await this.establishmentQuery.findOne({
      select: { id: true, latitude: true, longitude: true },
      where: { id: establishmentId.value },
    });

    if (!establishment) return null;

    return {
      latitude: establishment.latitude,
      longitude: establishment.longitude,
    };
  }

  async findShowRelatedProductsById(
    establishmentId: Id,
  ): Promise<boolean | null> {
    const establishment = await this.establishmentQuery.findOne({
      select: { id: true, showRelatedProducts: true },
      where: { id: establishmentId.value },
    });

    if (!establishment) return null;

    return establishment.showRelatedProducts ?? false;
  }

  async findFontById(fontId: Id): Promise<FindFontById | null> {
    const font = await this.fontQuery.findOne({
      select: ['id', 'name'],
      where: { id: fontId.value },
    });

    if (!font) return null;

    return { id: font.id, name: font.name };
  }

  async findAllFonts(): Promise<[FindAllFonts[], number]> {
    const [fonts, total] = await this.fontQuery.findAndCount({
      select: ['id', 'name'],
    });

    return [fonts, total];
  }

  async findWeekdays(): Promise<[FindWeekday[], number]> {
    const [fonts, total] = await this.weekdayQuery.findAndCount({
      select: ['id', 'name', 'shortName'],
      order: { sortOrder: 'ASC' },
    });

    return [fonts, total];
  }

  async findPersonalizationSettings(
    establishmentId: Id,
  ): Promise<PersonalizationSettings | null> {
    const personalizationSettings = await this.establishmentQuery.findOne({
      relations: {
        theme: {
          font: true,
        },
      },
      select: {
        id: true,
        name: true,
        logoImagePath: true,
        description: true,
        faviconImagePath: true,
        showRelatedProducts: true,
        theme: {
          primaryColor: true,
          secondaryColor: true,
          accentColor: true,
          backgroundColor: true,
          surfaceColor: true,
          textPrimaryColor: true,
          textSecondaryColor: true,
          font: { id: true, name: true },
          baseFontSize: true,
        },
      },
      where: { id: establishmentId.value },
    });

    return personalizationSettings;
  }

  async findEstablishmentSettings(
    establishmentId: Id,
  ): Promise<EstablishmentSettings | null> {
    const establishmentSettings = await this.establishmentQuery.findOne({
      select: {
        id: true,
        name: true,
        description: true,
        slug: true,
      },
      where: { id: establishmentId.value },
    });

    return establishmentSettings;
  }
}
