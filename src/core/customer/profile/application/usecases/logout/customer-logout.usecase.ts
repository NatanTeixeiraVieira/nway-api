import { CustomerAuthTokenService } from '@/core/customer/profile/application/services/auth-tokens.service';
import { UseCase } from '@/shared/application/usecases/use-case';

type Input = void;
type Output = void;

export class CustomerLogoutUseCase implements UseCase<Input, Output> {
  constructor(
    private readonly customerAuthTokenService: CustomerAuthTokenService,
  ) {}

  async execute(): Promise<void> {
    this.customerAuthTokenService.clearTokensCookies();
  }
}
