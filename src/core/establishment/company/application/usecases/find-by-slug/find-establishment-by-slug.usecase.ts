import { EstablishmentErrorCodeApp } from '@/core/establishment/company/application/errors/code/establishment-error-code-app';
import {
  EstablishmentQuery,
  FindEstablishmentBySlug,
} from '@/core/establishment/company/application/queries/establishment.query';
import { computeNextOpeningBoundary } from '@/core/establishment/company/domain/rules/establishment-opening-hours';
import { WeekdaysMapper } from '@/core/establishment/company/domain/vos/weekday.vo';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { StorageService } from '@/shared/application/services/storage.service';
import { UseCase } from '@/shared/application/usecases/use-case';

type Input = {
  slug: string;
};

export type FindEstablishmentBySlugOutput = Omit<
  FindEstablishmentBySlug,
  'openingHours'
> & {
  isOpenNow: boolean;
  nextBoundaryType: 'opens' | 'closes' | null;
  nextBoundaryTime: string | null;
  nextBoundaryWeekdayName: string | null;
};

export class FindEstablishmentBySlugUseCase implements UseCase<
  Input,
  FindEstablishmentBySlugOutput
> {
  constructor(
    private readonly establishmentQuery: EstablishmentQuery,
    private readonly storageService: StorageService,
  ) {}

  async execute({ slug }: Input): Promise<FindEstablishmentBySlugOutput> {
    const establishment = await this.establishmentQuery.findBySlug(slug);

    if (!establishment) {
      throw new NotFoundError(
        EstablishmentErrorCodeApp.ESTABLISHMENT_NOT_FOUND,
      );
    }

    const { openingHours, ...rest } = establishment;
    const boundary = computeNextOpeningBoundary(openingHours);
    const nextBoundaryWeekdayName = boundary.nextBoundaryWeekdayId
      ? WeekdaysMapper[boundary.nextBoundaryWeekdayId].name
      : null;

    return {
      ...rest,
      logoImagePath: establishment.logoImagePath
        ? this.storageService.getUrl(establishment.logoImagePath)
        : null,
      faviconImagePath: establishment.faviconImagePath
        ? this.storageService.getUrl(establishment.faviconImagePath)
        : null,
      isOpenNow: boundary.isOpenNow,
      nextBoundaryType: boundary.nextBoundaryType,
      nextBoundaryTime: boundary.nextBoundaryTime,
      nextBoundaryWeekdayName,
    };
  }
}
