import { ActivateCollaboratorAdminService } from '@/core/establishment/collaborator/application/services/activate-collaborator.service';
import { EstablishmentErrorCodeApp } from '@/core/establishment/company/application/errors/code/establishment-error-code-app';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { BadRequestError } from '@/shared/application/errors/bad-request-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Params = {
  establishmentId: string;
  payerEmail: string;
  payerName: string;
  nextDueDate: Date;
};

export class ActivateEstablishmentService {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly establishmentRepository: EstablishmentRepository,
    private readonly activateCollaboratorService: ActivateCollaboratorAdminService,
  ) {}

  async finish(params: Params): Promise<void> {
    const establishmentId = new Id(params.establishmentId);

    if (establishmentId.notification.hasErrors()) {
      throw new BadRequestError(
        EstablishmentErrorCodeApp.INVALID_ESTABLISHMENT_ID,
      );
    }

    const establishment =
      await this.establishmentRepository.findById(establishmentId);

    if (!establishment) {
      throw new NotFoundError(
        EstablishmentErrorCodeApp.ESTABLISHMENT_NOT_FOUND,
      );
    }

    establishment.activate({
      nextDueDate: params.nextDueDate,
      payerName: params.payerName,
      payerEmail: params.payerEmail,
    });

    return await this.uow.do(async () => {
      await this.establishmentRepository.update(establishment);
      await this.activateCollaboratorService.activate({ establishmentId });
    });
  }
}
