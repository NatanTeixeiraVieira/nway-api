import {
  EstablishmentQuery,
  EstablishmentSettings,
  FindAllFonts,
  FindAllOpeningHours,
  FindAllOpeningHoursOptions,
  FindFontById,
  FindWeekday,
  PersonalizationSettings,
} from '@/core/establishment/company/application/queries/establishment.query';
import { EstablishmentSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment.schema';
import { FontSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/font.schema';
import { WeekdaySchema } from '@/core/establishment/company/infra/database/typeorm/schemas/weekday.schema';
import { Id } from '@/shared/domain/vos/id.vo';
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
  ) {}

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
      .orderBy('w.createdAt', 'ASC')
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
    return await this.establishmentQuery.existsBy({ cnpj, active: true });
  }

  async slugExists(slug: string): Promise<boolean> {
    return await this.establishmentQuery.existsBy({ slug, active: true });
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
