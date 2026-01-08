export interface RegisterCredentialsService {
  register(email: string, password: string): Promise<void>;
}
