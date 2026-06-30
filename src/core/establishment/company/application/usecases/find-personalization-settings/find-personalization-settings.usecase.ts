import { EstablishmentErrorCodeApp } from '@/core/establishment/company/application/errors/code/establishment-error-code-app';
import {
  EstablishmentQuery,
  PersonalizationSettings,
} from '@/core/establishment/company/application/queries/establishment.query';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { StorageService } from '@/shared/application/services/storage.service';
import { UseCase } from '@/shared/application/usecases/use-case';

type Input = undefined;

export type FindPersonalizationSettingsOutput = PersonalizationSettings;

export class FindPersonalizationSettingsUseCase implements UseCase<
  Input,
  FindPersonalizationSettingsOutput
> {
  constructor(
    private readonly loggedUserService: LoggedUserService,
    private readonly establishmentQuery: EstablishmentQuery,
    private readonly storageService: StorageService,
  ) {}

  async execute(): Promise<FindPersonalizationSettingsOutput> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const personalizationSettings =
      await this.establishmentQuery.findPersonalizationSettings(
        loggedUser.establishmentId,
      );

    if (!personalizationSettings) {
      throw new NotFoundError(
        EstablishmentErrorCodeApp.ESTABLISHMENT_NOT_FOUND,
      );
    }

    return {
      ...personalizationSettings,
      logoImagePath: personalizationSettings.logoImagePath
        ? this.storageService.getUrl(personalizationSettings.logoImagePath)
        : null,
      faviconImagePath: personalizationSettings.faviconImagePath
        ? this.storageService.getUrl(personalizationSettings.faviconImagePath)
        : null,
    };
  }
}
