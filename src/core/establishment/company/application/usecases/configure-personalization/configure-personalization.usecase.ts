import { AssertEditLockService } from '@/core/establishment/edit-lock/application/services/assert-edit-lock.service';
import { EditLockResourceTypes } from '@/core/establishment/edit-lock/domain/repositories/edit-lock.repository';
import { EstablishmentErrorCodeApp } from '@/core/establishment/company/application/errors/code/establishment-error-code-app';
import { EstablishmentQuery } from '@/core/establishment/company/application/queries/establishment.query';
import { Establishment } from '@/core/establishment/company/domain/entities/establishment.aggregate';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import {
  CollaboratorContext,
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { FileInput } from '@/shared/application/inputs/file';
import {
  StorageService,
  UploadFaviconImageResponse,
  UploadLogoImageResponse,
} from '@/shared/application/services/storage.service';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  logoImage: FileInput | null;
  faviconImage: FileInput | null;
  name: string;
  description: string | null;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  surfaceColor: string;
  textPrimaryColor: string;
  textSecondaryColor: string;
  showRelatedProducts: boolean;
  font: {
    id: string;
    size: number;
  };
  editSessionId?: string;
};

export class CongigurePersonalizationUseCase implements UseCase<Input, void> {
  private loggedUser: CollaboratorContext;

  constructor(
    private readonly uow: UnitOfWork,
    private readonly loggedUserService: LoggedUserService,
    private readonly storageService: StorageService,
    private readonly establishmentRepository: EstablishmentRepository,
    private readonly establishmentQuery: EstablishmentQuery,
    private readonly assertEditLockService: AssertEditLockService,
  ) {}

  async execute(input: Input): Promise<void> {
    this.loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!this.loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    await this.assertEditLockService.assertHeld({
      resourceType: EditLockResourceTypes.ESTABLISHMENT,
      sessionId: input.editSessionId,
    });

    const establishment = await this.establishmentRepository.findById(
      this.loggedUser.establishmentId,
    );

    if (!establishment) {
      throw new NotFoundError(
        EstablishmentErrorCodeApp.ESTABLISHMENT_NOT_FOUND,
      );
    }

    const font = await this.establishmentQuery.findFontById(
      Id.ensure(input.font.id),
    );

    if (!font) {
      throw new NotFoundError(EstablishmentErrorCodeApp.FONT_NOT_FOUND);
    }

    await this.uow.do(async () => {
      const { logoImagePath, faviconImagePath } = await this.uploadImage(
        input,
        establishment,
      );

      establishment.configurePersonalization({
        name: input.name,
        description: input.description,
        primaryColor: input.primaryColor,
        secondaryColor: input.secondaryColor,
        accentColor: input.accentColor,
        backgroundColor: input.backgroundColor,
        surfaceColor: input.surfaceColor,
        textPrimaryColor: input.textPrimaryColor,
        textSecondaryColor: input.textSecondaryColor,
        showRelatedProducts: input.showRelatedProducts,
        font: {
          name: font.name,
          size: input.font.size,
        },
        logoImagePath,
        faviconImagePath,
      });

      await this.establishmentRepository.update(establishment);
    });
  }

  private async uploadImage(
    input: Input,
    establishment: Establishment,
  ): Promise<{
    logoImagePath: string | null;
    faviconImagePath: string | null;
  }> {
    const previousLogoPath = establishment.logoImagePath;
    const previousFaviconPath = establishment.faviconImagePath;

    let logoImagePath: UploadLogoImageResponse | null = null;
    let faviconImagePath: UploadFaviconImageResponse | null = null;

    if (input.logoImage) {
      logoImagePath = await this.storageService.uploadLogo(
        input.logoImage?.buffer,
        this.loggedUser.establishmentId,
      );

      if (previousLogoPath) {
        await this.storageService.delete(previousLogoPath).catch(() => {});
      }
    }

    if (input.faviconImage) {
      faviconImagePath = await this.storageService.uploadFavicon(
        input.faviconImage?.buffer,
        this.loggedUser.establishmentId,
      );

      if (previousFaviconPath) {
        await this.storageService.delete(previousFaviconPath).catch(() => {});
      }
    }

    return {
      logoImagePath: logoImagePath?.path ?? previousLogoPath,
      faviconImagePath: faviconImagePath?.path ?? previousFaviconPath,
    };
  }
}
