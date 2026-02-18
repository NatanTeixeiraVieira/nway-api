export type TokenPayload = {
  sub: string;
  email: string;
  realm_access: {
    roles: string[];
  };
};
