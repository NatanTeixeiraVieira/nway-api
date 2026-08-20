export type TokenPayload = {
  sub: string;
  email: string;
  /** Keycloak issuer URL, e.g. `https://auth.example.com/realms/customer`. */
  iss?: string;
  realm_access: {
    roles: string[];
  };
};
