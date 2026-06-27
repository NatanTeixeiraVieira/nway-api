export const PersonalizationPermissions = {
  PAGE_CREATE: { action: 'create', resource: 'page' },
  PAGE_UPDATE: { action: 'update', resource: 'page' },
  PAGE_DELETE: { action: 'delete', resource: 'page' },
  PAGE_FIND_ALL_BY_ESTABLISHMENT: {
    action: 'findAllByEstablishment',
    resource: 'page',
  },
} as const;
