import { AuthTokenService } from '@/core/establishment/collaborator/application/services/auth-tokens.service';
import { CollaboratorErrorCode } from '@/core/establishment/collaborator/domain/repositories/collaborator-error-code';
import { CollaboratorRepository } from '@/core/establishment/collaborator/domain/repositories/collaborator.repository';
import { EstablishmentRepository } from '@/core/establishment/company/domain/repositories/establishment.repository';
import { AuthService } from '@/shared/application/auth/services/auth.service';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';

type Input = {
  email: string;
  password: string;
};

type Output = void;

export class CollaboratorLoginUseCase implements UseCase<Input, Output> {
  constructor(
    private readonly authService: AuthService,
    private readonly collaboratorRepository: CollaboratorRepository,
    private readonly establishmentRepository: EstablishmentRepository,
    private readonly authTokenService: AuthTokenService,
  ) {}

  async execute({ email, password }: Input): Promise<void> {
    const collaborator = await this.collaboratorRepository.findByEmail(email);

    if (!collaborator) {
      throw new UnauthorizedError(
        CollaboratorErrorCode.INVALID_EMAIL_OR_PASSWORD,
      );
    }

    let accessToken: string;
    let refreshToken: string;

    try {
      const loginResponse = await this.authService.login({
        login: email,
        password,
      });

      accessToken = loginResponse.accessToken;
      refreshToken = loginResponse.refreshToken;
    } catch {
      throw new UnauthorizedError(
        CollaboratorErrorCode.INVALID_EMAIL_OR_PASSWORD,
      );
    }

    // Only checked after the password is confirmed correct - a suspended
    // or deactivated establishment must not leak its status to a
    // wrong-password attempt.
    const establishment = await this.establishmentRepository.findById(
      collaborator.establishmentId,
    );

    if (establishment?.isReactivationPending()) {
      throw new UnauthorizedError(
        CollaboratorErrorCode.COLLABORATOR_ESTABLISHMENT_REACTIVATION_PENDING,
      );
    }

    if (establishment?.isCurrentlyDeactivated()) {
      throw new UnauthorizedError(
        CollaboratorErrorCode.COLLABORATOR_ESTABLISHMENT_DEACTIVATED,
      );
    }

    if (establishment?.isCurrentlySuspended()) {
      throw new UnauthorizedError(
        CollaboratorErrorCode.COLLABORATOR_ESTABLISHMENT_SUSPENDED,
      );
    }

    this.authTokenService.setTokensInCookies(accessToken, refreshToken);
  }
}
