import { EstablishmentErrorCodeApp } from '@/core/establishment/company/application/errors/code/establishment-error-code-app';
import {
  EstablishmentQuery,
  FindEstablishmentBySlug,
} from '@/core/establishment/company/application/queries/establishment.query';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { StorageService } from '@/shared/application/services/storage.service';
import { UseCase } from '@/shared/application/usecases/use-case';

type Input = {
  slug: string;
};

export type FindEstablishmentBySlugOutput = FindEstablishmentBySlug;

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

    return {
      ...establishment,
      logoImagePath: establishment.logoImagePath
        ? this.storageService.getUrl(establishment.logoImagePath)
        : null,
    };
  }
}
