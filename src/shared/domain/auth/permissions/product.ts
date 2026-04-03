export const ProductCatalogPermissions = {
  CATEGORY_FIND_ALL_PAGINATED: {
    action: 'findAllPaginated',
    resource: 'category',
  },
  CATEGORY_PRODUCTS: {
    action: 'categoryProducts',
    resource: 'category',
  },
  CATEGORY_CREATE: { action: 'create', resource: 'category' },
  CATEGORY_UPDATE: { action: 'update', resource: 'category' },
  CATEGORY_REORDER: { action: 'reorder', resource: 'category' },
  CATEGORY_REORDER_PRODUCTS: {
    action: 'reorderProducts',
    resource: 'category',
  },
  CATEGORY_DELETE: { action: 'delete', resource: 'category' },
  PRODUCT_CREATE: { action: 'create', resource: 'product' },
  PRODUCT_UPDATE: { action: 'update', resource: 'product' },
  PRODUCT_FIND_ALL_PAGINATED: {
    action: 'findAllPaginated',
    resource: 'product',
  },
  PRODUCT_FIND_BY_ID: { action: 'findAById', resource: 'product' },
} as const;
