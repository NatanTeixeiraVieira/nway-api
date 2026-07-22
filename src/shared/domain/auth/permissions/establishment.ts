export const EstablishmentPermissions = {
  PRODUCT_CREATE: { action: 'create', resource: 'product' },
  PRODUCT_UPDATE: { action: 'update', resource: 'product' },
  PRODUCT_DELETE: { action: 'delete', resource: 'product' },
  ROLE_FIND_ALL_PAGINATED: { action: 'findAllPaginated', resource: 'role' },
  ROLE_CREATE: { action: 'create', resource: 'role' },
  ROLE_UPDATE: { action: 'update', resource: 'role' },
  ROLE_DELETE: { action: 'delete', resource: 'role' },
  COLLABORATOR_CREATE: { action: 'create', resource: 'collaborator' },
  COLLABORATOR_UPDATE: { action: 'update', resource: 'collaborator' },
  COLLABORATOR_DELETE: { action: 'delete', resource: 'collaborator' },
  COLLABORATOR_FIND_ALL_PAGINATED: {
    action: 'findAllPaginated',
    resource: 'collaborator',
  },
  COMPANY_CONFIGURE_PERSONALIZATION: {
    action: 'configurePersonalization',
    resource: 'company',
  },
  COMPANY_UPDATE_SETTINGS: {
    action: 'updateSettings',
    resource: 'company',
  },
  COMPANY_VIEW_PERSONALIZATION: {
    action: 'viewPersonalization',
    resource: 'company',
  },
  COMPANY_VIEW_OPENING_HOUR: {
    action: 'viewOpeningHour',
    resource: 'company',
  },
  COMPANY_CREATE_OPENING_HOUR: {
    action: 'createOpeningHour',
    resource: 'company',
  },
  COMPANY_UPDATE_OPENING_HOUR: {
    action: 'updateOpeningHour',
    resource: 'company',
  },
  COMPANY_DELETE_OPENING_HOUR: {
    action: 'deleteOpeningHour',
    resource: 'company',
  },
} as const;
