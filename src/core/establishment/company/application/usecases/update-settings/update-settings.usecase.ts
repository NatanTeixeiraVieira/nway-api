import { AssertEditLockService } from '@/core/establishment/edit-lock/application/services/assert-edit-lock.service';
import { EditLockResourceTypes } from '@/core/establishment/edit-lock/domain/repositories/edit-lock.repository';
import { EstablishmentErrorCodeApp } from '@/core/establishment/company/application/errors/code/establishment-error-code-app';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  name: string;
  description: string | null;
  slug: string;
  editSessionId?: string;
};

export class UpdateSettingsUseCase implements UseCase<Input, void> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly loggedUserService: LoggedUserService,
    private readonly establishmentRepository: EstablishmentRepository,
    private readonly assertEditLockService: AssertEditLockService,
  ) {}

  async execute(input: Input): Promise<void> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    await this.assertEditLockService.assertHeld({
      resourceType: EditLockResourceTypes.ESTABLISHMENT,
      sessionId: input.editSessionId,
    });

    const establishment = await this.establishmentRepository.findById(
      loggedUser.establishmentId,
    );

    if (!establishment) {
      throw new NotFoundError(
        EstablishmentErrorCodeApp.ESTABLISHMENT_NOT_FOUND,
      );
    }
    establishment.updateSettings({
      name: input.name,
      description: input.description,
      slug: input.slug,
      updatedBy: Id.ensure(loggedUser.id),
    });

    await this.uow.do(async () => {
      await this.establishmentRepository.update(establishment);
    });
  }
}
