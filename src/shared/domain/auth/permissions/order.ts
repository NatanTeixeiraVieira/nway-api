export const OrderPermissions = {
  STATUS_FIND_ALL_PAGINATED: {
    action: 'findAllPaginated',
    resource: 'status',
  },
  STATUS_CREATE: { action: 'create', resource: 'status' },
  STATUS_UPDATE: { action: 'update', resource: 'status' },
  STATUS_DELETE: { action: 'delete', resource: 'status' },
} as const;
