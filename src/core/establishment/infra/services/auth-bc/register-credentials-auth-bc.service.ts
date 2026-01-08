import { RegisterCredentialsService } from '@/core/establishment/application/services/register-credentials.service';

export class RegisterCredentialsAuthBCService implements RegisterCredentialsService {
  async register(email: string, password: string): Promise<void> {}
}
