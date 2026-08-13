import { AuthTokenService } from '@/core/establishment/collaborator/application/services/auth-tokens.service';
import { UseCase } from '@/shared/application/usecases/use-case';

type Input = void;
type Output = void;

export class CollaboratorLogoutUseCase implements UseCase<Input, Output> {
  constructor(private readonly authTokenService: AuthTokenService) {}

  async execute(): Promise<void> {
    this.authTokenService.clearTokensCookies();
  }
}
