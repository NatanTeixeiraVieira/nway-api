export type UserContext = {
  id: string;
  isEnabled: boolean;
  permissions: string[];
};

export interface LoggedUserService {
  getLoggedUser(): UserContext;
  setLoggedUser(): UserContext;
}
