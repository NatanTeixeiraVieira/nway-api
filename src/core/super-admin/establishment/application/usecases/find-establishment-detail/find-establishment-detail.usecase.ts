import { SuperAdminEstablishmentErrorCodeApp } from '@/core/super-admin/establishment/application/error/code/super-admin-establishment-error-code-app';
import {
  SuperAdminEstablishmentDetail,
  SuperAdminEstablishmentQuery,
} from '@/core/super-admin/establishment/application/queries/super-admin-establishment.query';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  establishmentId: string;
};

type Output = SuperAdminEstablishmentDetail;

export class FindEstablishmentDetailUseCase implements UseCase<Input, Output> {
  constructor(
    private readonly superAdminEstablishmentQuery: SuperAdminEstablishmentQuery,
  ) {}

  async execute(input: Input): Promise<Output> {
    const detail = await this.superAdminEstablishmentQuery.findDetailById(
      Id.ensure(input.establishmentId),
    );

    if (!detail) {
      throw new NotFoundError(
        SuperAdminEstablishmentErrorCodeApp.ESTABLISHMENT_NOT_FOUND,
      );
    }

    return detail;
  }
}
