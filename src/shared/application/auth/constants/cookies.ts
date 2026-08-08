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
} as const;
