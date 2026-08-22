export type AuthUser = {
  email: string;
  login: string;
  password: string;
};

export type CreateAuthUserParams = {
  email: string;
  enabled: boolean;
  emailVerified: boolean;
  password: string;
};

export type UpdateAuthUserParams = {
  previousEmail: string;
  email: string;
  enabled: boolean;
  emailVerified: boolean;
  password: string;
};

export type AuthLoginResponse = {
  accessToken: string;
  refreshToken: string;
};

export type AuthLoginParams = {
  login: string;
  password: string;
};

export type SendVerificationEmailOptions = {
  redirectUri?: string;
  lifespan?: number;
};

export interface AuthService {
  createAuthUser(user: CreateAuthUserParams): Promise<void>;
  updateAuthUser(user: UpdateAuthUserParams): Promise<void>;
  deactivateAuthUser(email: string): Promise<void>;
  activateAuthUser(email: string): Promise<void>;
  generateEmailVerificationCode(): Promise<string>;
  sendVerificationEmail(
    email: string,
    options?: SendVerificationEmailOptions,
  ): Promise<void>;
  checkEmail(email: string): Promise<void>;
  resetPassword(email: string, password: string): Promise<void>;
  login(params: AuthLoginParams): Promise<AuthLoginResponse>;
  refresh(refreshToken: string): Promise<AuthLoginResponse>;
  deleteAuthUser(email: string): Promise<void>;
  endSession(refreshToken: string): Promise<void>;
}
