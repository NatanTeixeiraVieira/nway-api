import { EstablishmentErrorCodeApp } from '@/core/establishment/company/application/errors/code/establishment-error-code-app';
import {
  OpeningHourOutput,
  OpeningHourOutputMapper,
} from '@/core/establishment/company/application/outputs/opening-hour.output';
import { EstablishmentQuery } from '@/core/establishment/company/application/queries/establishment.query';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  startDate: string;
  endDate: string;
  weekdayId: string;
};

export class CreateOpeningHourUseCase implements UseCase<
  Input,
  OpeningHourOutput
> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly establishmentRepository: EstablishmentRepository,
    private readonly establishmentQuery: EstablishmentQuery,
    private readonly loggedUserService: LoggedUserService,
    private readonly openingHourOutputMapper: OpeningHourOutputMapper,
  ) {}

  async execute(input: Input): Promise<OpeningHourOutput> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const establishment = await this.establishmentRepository.findById(
      loggedUser.establishmentId,
    );

    if (!establishment) {
      throw new NotFoundError(
        EstablishmentErrorCodeApp.ESTABLISHMENT_NOT_FOUND,
      );
    }

    const weekday = await this.establishmentQuery.findWeekdayById(
      Id.ensure(input.weekdayId),
    );

    if (!weekday) {
      throw new NotFoundError(EstablishmentErrorCodeApp.WEEKDAY_NOT_FOUND);
    }

    const openingHours = establishment.addOpeningHour({
      addedBy: Id.ensure(loggedUser.id),
      endDate: input.endDate,
      startDate: input.startDate,
      weekdayId: input.weekdayId,
    });

    if (establishment.hasErrors()) {
      throw new EntityValidationError(establishment.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.establishmentRepository.update(establishment);
    });

    return this.openingHourOutputMapper.toOutput(openingHours);
  }
}
