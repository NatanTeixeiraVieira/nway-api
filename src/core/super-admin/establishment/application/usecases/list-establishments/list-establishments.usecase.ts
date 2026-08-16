import {
  SuperAdminEstablishmentListItem,
  SuperAdminEstablishmentQuery,
} from '@/core/super-admin/establishment/application/queries/super-admin-establishment.query';
import {
  Pagination,
  PaginationParams,
} from '@/shared/application/outputs/pagination';
import { UseCase } from '@/shared/application/usecases/use-case';

type Input = {
  search?: string;
  pagination: PaginationParams;
};

type Output = Pagination<SuperAdminEstablishmentListItem>;

export class ListEstablishmentsUseCase implements UseCase<Input, Output> {
  constructor(
    private readonly superAdminEstablishmentQuery: SuperAdminEstablishmentQuery,
  ) {}

  async execute(input: Input): Promise<Output> {
    return this.superAdminEstablishmentQuery.findAllPaginated(
      { search: input.search },
      input.pagination,
    );
  }
}
