import { Id } from '@/shared/domain/vos/id.vo';

type BaseUserContext = {
  id: string;
  isEnabled: boolean;
  permissions: string[];
};

export type CollaboratorContext = BaseUserContext & {
  context: 'collaborator';
  establishmentId: Id;
  roleName: string;
};

export type CustomerContext = BaseUserContext & {
  context: 'customer';
};

export type UserContext = CollaboratorContext | CustomerContext;

export const Contexts = {
  COLLABORATOR: 'collaborator',
  CUSTOMER: 'customer',
} as const;

export interface LoggedUserService {
  getLoggedUser<T extends UserContext['context']>(
    context: T,
  ): Extract<UserContext, { context: T }>;
  setLoggedUser(user: UserContext): void;
}
