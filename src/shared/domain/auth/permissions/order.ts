export const OrderPermissions = {
  ORDER_FIND_ALL_PAGINATED: {
    action: 'findAllPaginated',
    resource: 'order',
  },
  ORDER_FIND_BY_ID: { action: 'findById', resource: 'order' },
  ORDER_UPDATE_STATUS: { action: 'updateStatus', resource: 'order' },
  ORDER_FINALIZE: { action: 'finalize', resource: 'order' },
  STATUS_FIND_ALL_PAGINATED: {
    action: 'findAllPaginated',
    resource: 'status',
  },
  STATUS_CREATE: { action: 'create', resource: 'status' },
  STATUS_UPDATE: { action: 'update', resource: 'status' },
  STATUS_DELETE: { action: 'delete', resource: 'status' },
  PAYMENT_METHOD_FIND_ALL_PAGINATED: {
    action: 'findAllPaginated',
    resource: 'paymentMethod',
  },
  PAYMENT_METHOD_CREATE: { action: 'create', resource: 'paymentMethod' },
  PAYMENT_METHOD_UPDATE: { action: 'update', resource: 'paymentMethod' },
  PAYMENT_METHOD_DELETE: { action: 'delete', resource: 'paymentMethod' },
  PAYMENT_METHOD_CHANGE_ACTIVATION: {
    action: 'changeActivation',
    resource: 'paymentMethod',
  },
  DELIVERY_PRICE_FIND_ALL_PAGINATED: {
    action: 'findAllPaginated',
    resource: 'deliveryPrice',
  },
  DELIVERY_PRICE_CREATE: { action: 'create', resource: 'deliveryPrice' },
  DELIVERY_PRICE_UPDATE: { action: 'update', resource: 'deliveryPrice' },
  DELIVERY_PRICE_DELETE: { action: 'delete', resource: 'deliveryPrice' },
} as const;
