export const CookiesConstants = {
  ESTABLISHMENT_ACCESS_TOKEN: 'establishment_access_token',
  ESTABLISHMENT_REFRESH_TOKEN: 'establishment_refresh_token',
  ESTABLISHMENT_SESSION: 'establishment_session',
  ESTABLISHMENT_ACCESS_TOKEN_PATH: '/',
  ESTABLISHMENT_REFRESH_TOKEN_PATH: '/api/v1/collaborator/refresh',
  ESTABLISHMENT_SESSION_PATH: '/',

  CUSTOMER_ACCESS_TOKEN: 'customer_access_token',
  CUSTOMER_REFRESH_TOKEN: 'customer_refresh_token',
  CUSTOMER_SESSION: 'customer_session',
  CUSTOMER_ACCESS_TOKEN_PATH: '/',
  CUSTOMER_REFRESH_TOKEN_PATH: '/api/v1/customer/refresh',
  CUSTOMER_SESSION_PATH: '/',

  SUPER_ADMIN_ACCESS_TOKEN: 'super_admin_access_token',
  SUPER_ADMIN_REFRESH_TOKEN: 'super_admin_refresh_token',
  SUPER_ADMIN_SESSION: 'super_admin_session',
  SUPER_ADMIN_ACCESS_TOKEN_PATH: '/',
  // Unlike collaborator/customer, super-admin's logout endpoint also needs
  // to read this cookie (to call Keycloak's end_session_endpoint), so it
  // can't be scoped to /refresh alone - scoped to the super-admin auth
  // routes as a group instead of the whole API.
  SUPER_ADMIN_REFRESH_TOKEN_PATH: '/api/v1/super-admin',
  SUPER_ADMIN_SESSION_PATH: '/',
} as const;
