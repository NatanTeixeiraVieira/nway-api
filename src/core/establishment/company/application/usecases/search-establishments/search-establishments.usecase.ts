import {
  EstablishmentQuery,
  SearchEstablishmentsItem,
} from '@/core/establishment/company/application/queries/establishment.query';
import { computeIsOpenNow } from '@/core/establishment/company/application/services/compute-is-open-now';
import {
  Pagination,
  PaginationParams,
} from '@/shared/application/outputs/pagination';
import { StorageService } from '@/shared/application/services/storage.service';
import { UseCase } from '@/shared/application/usecases/use-case';

type Input = {
  pagination: PaginationParams;
  search?: string;
  stateId?: string;
  cityId?: string;
};

export type SearchEstablishmentsItemOutput = SearchEstablishmentsItem & {
  isOpenNow: boolean;
};

export type SearchEstablishmentsOutput =
  Pagination<SearchEstablishmentsItemOutput>;

export class SearchEstablishmentsUseCase implements UseCase<
  Input,
  SearchEstablishmentsOutput
> {
  constructor(
    private readonly establishmentQuery: EstablishmentQuery,
    private readonly storageService: StorageService,
  ) {}

  async execute({
    pagination,
    search,
    stateId,
    cityId,
  }: Input): Promise<SearchEstablishmentsOutput> {
    const result = await this.establishmentQuery.searchEstablishments(
      { search, stateId, cityId },
      pagination,
    );

    return {
      items: result.items.map((item) => ({
        ...item,
        logoImagePath: item.logoImagePath
          ? this.storageService.getUrl(item.logoImagePath)
          : null,
        isOpenNow: computeIsOpenNow(item.openingHours),
      })),
      meta: result.meta,
    };
  }
}
