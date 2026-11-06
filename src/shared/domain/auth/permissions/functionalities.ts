import { FunctionalityProps } from '@/core/establishment/functionality/domain/functionality.entity';
import {
  extractPermission,
  Permissions,
  PermissionsKeys,
} from '@/shared/domain/auth/permissions/permissions';

const functionalitiesMapper: Record<PermissionsKeys, FunctionalityProps> = {
  CATEGORY_FIND_ALL_PAGINATED: {
    code: extractPermission(Permissions.CATEGORY_FIND_ALL_PAGINATED),
    name: 'Listar categorias (paginado)',
    description: 'Permite listar categorias de forma paginada',
  },
  CATEGORY_PRODUCTS: {
    code: extractPermission(Permissions.CATEGORY_PRODUCTS),
    name: 'Listar produtos da categoria',
    description: 'Permite visualizar os produtos de uma categoria',
  },
  CATEGORY_REORDER_PRODUCTS: {
    code: extractPermission(Permissions.CATEGORY_REORDER_PRODUCTS),
    name: 'Reordenar produtos da categoria',
    description: 'Permite alterar a ordem dos produtos dentro de uma categoria',
  },
  CATEGORY_CREATE: {
    code: extractPermission(Permissions.CATEGORY_CREATE),
    name: 'Criar categoria',
    description: 'Permite criar categorias',
  },
  CATEGORY_UPDATE: {
    code: extractPermission(Permissions.CATEGORY_UPDATE),
    name: 'Atualizar categoria',
    description: 'Permite atualizar categorias',
  },
  CATEGORY_REORDER: {
    code: extractPermission(Permissions.CATEGORY_REORDER),
    name: 'Reordenar categorias',
    description: 'Permite alterar a ordem das categorias',
  },
  CATEGORY_DELETE: {
    code: extractPermission(Permissions.CATEGORY_DELETE),
    name: 'Deletar categoria',
    description: 'Permite deletar categorias',
  },
  PRODUCT_CREATE: {
    code: extractPermission(Permissions.PRODUCT_CREATE),
    name: 'Criar produto',
    description: 'Permite criar produtos',
  },
  PRODUCT_UPDATE: {
    code: extractPermission(Permissions.PRODUCT_UPDATE),
    name: 'Atualizar produto',
    description: 'Permite atualizar produtos',
  },
  PRODUCT_FIND_ALL_PAGINATED: {
    code: extractPermission(Permissions.PRODUCT_FIND_ALL_PAGINATED),
    name: 'Listar produtos (paginado)',
    description: 'Permite listar produtos de forma paginada',
  },
  PRODUCT_FIND_BY_ID: {
    code: extractPermission(Permissions.PRODUCT_FIND_BY_ID),
    name: 'Buscar produto por ID',
    description: 'Permite buscar um produto específico pelo ID',
  },
  PRODUCT_DELETE: {
    code: extractPermission(Permissions.PRODUCT_DELETE),
    name: 'Deletar produto',
    description: 'Permite deletar produtos',
  },
  ROLE_FIND_ALL_PAGINATED: {
    code: extractPermission(Permissions.ROLE_FIND_ALL_PAGINATED),
    name: 'Listar cargos (paginado)',
    description: 'Permite listar cargos de forma paginada',
  },
  ROLE_CREATE: {
    code: extractPermission(Permissions.ROLE_CREATE),
    name: 'Criar cargo',
    description: 'Permite criar cargos',
  },
  ROLE_UPDATE: {
    code: extractPermission(Permissions.ROLE_UPDATE),
    name: 'Atualizar cargo',
    description: 'Permite atualizar cargos',
  },
  ROLE_DELETE: {
    code: extractPermission(Permissions.ROLE_DELETE),
    name: 'Deletar cargo',
    description: 'Permite deletar cargos',
  },
  COLLABORATOR_FIND_ALL_PAGINATED: {
    code: extractPermission(Permissions.COLLABORATOR_FIND_ALL_PAGINATED),
    name: 'Listar colaboradores (paginado)',
    description: 'Permite listar colaboradores de forma paginada',
  },
  COLLABORATOR_CREATE: {
    code: extractPermission(Permissions.COLLABORATOR_CREATE),
    name: 'Criar colaborador',
    description: 'Permite criar colaboradores',
  },
  COLLABORATOR_UPDATE: {
    code: extractPermission(Permissions.COLLABORATOR_UPDATE),
    name: 'Atualizar colaborador',
    description: 'Permite atualizar colaboradores',
  },
  COLLABORATOR_DELETE: {
    code: extractPermission(Permissions.COLLABORATOR_DELETE),
    name: 'Deletar colaborador',
    description: 'Permite deletar colaboradores',
  },
  PAGE_CREATE: {
    code: extractPermission(Permissions.PAGE_CREATE),
    name: 'Criar páginas',
    description: 'Permite criar páginas estáticas para o estabelecimento',
  },
  PAGE_UPDATE: {
    code: extractPermission(Permissions.PAGE_UPDATE),
    name: 'Atualizar páginas',
    description: 'Permite atualizar páginas estáticas para o estabelecimento',
  },
  PAGE_DELETE: {
    code: extractPermission(Permissions.PAGE_DELETE),
    name: 'Deletar página',
    description: 'Permite deletar páginas estáticas do estabelecimento',
  },
  PAGE_FIND_ALL_BY_ESTABLISHMENT: {
    code: extractPermission(Permissions.PAGE_FIND_ALL_BY_ESTABLISHMENT),
    name: 'Buscar todas as páginas por estabelecimento',
    description:
      'Permite buscar todas as páginas estáticas criados pelo estabelecimento',
  },
  COMPANY_CONFIGURE_PERSONALIZATION: {
    code: extractPermission(Permissions.COMPANY_CONFIGURE_PERSONALIZATION),
    name: 'Personalizar estabelecimentos',
    description:
      'Permite alterar as cores, fontes, logo, favicon, nome da loja e se vai mostrar produtos relacionados nos detalhes dos produtos',
  },
  COMPANY_VIEW_PERSONALIZATION: {
    code: extractPermission(Permissions.COMPANY_VIEW_PERSONALIZATION),
    name: 'Visualizar as configurações da personalização',
    description:
      'Permite visualizar as cores, fontes, logo, favicon, nome da loja e se vai mostrar produtos relacionados nos detalhes dos produtos',
  },
  COMPANY_CREATE_OPENING_HOUR: {
    code: extractPermission(Permissions.COMPANY_CREATE_OPENING_HOUR),
    name: 'Cadastrar horário de funcionamento',
    description:
      'Permite cadastrar os horários de funcionamento do estabelecimento',
  },
  COMPANY_UPDATE_OPENING_HOUR: {
    code: extractPermission(Permissions.COMPANY_UPDATE_OPENING_HOUR),
    name: 'Atualizar horário de funcionamento',
    description:
      'Permite atualizar os horários de funcionamento do estabelecimento',
  },
  COMPANY_DELETE_OPENING_HOUR: {
    code: extractPermission(Permissions.COMPANY_DELETE_OPENING_HOUR),
    name: 'Deletar horário de funcionamento',
    description:
      'Permite deletar os horários de funcionamento do estabelecimento',
  },
  ORDER_FIND_ALL_PAGINATED: {
    code: extractPermission(Permissions.ORDER_FIND_ALL_PAGINATED),
    name: 'Listar pedidos (paginado)',
    description:
      'Permite listar os pedidos do estabelecimento de forma paginada',
  },
  ORDER_FIND_BY_ID: {
    code: extractPermission(Permissions.ORDER_FIND_BY_ID),
    name: 'Visualizar pedido',
    description:
      'Permite visualizar os detalhes de um pedido do estabelecimento',
  },
  ORDER_UPDATE_STATUS: {
    code: extractPermission(Permissions.ORDER_UPDATE_STATUS),
    name: 'Atualizar status do pedido',
    description: 'Permite alterar o status de um pedido do estabelecimento',
  },
  ORDER_FINALIZE: {
    code: extractPermission(Permissions.ORDER_FINALIZE),
    name: 'Finalizar pedido',
    description:
      'Permite finalizar (marcar como entregue) um pedido do estabelecimento',
  },
  STATUS_FIND_ALL_PAGINATED: {
    code: extractPermission(Permissions.STATUS_FIND_ALL_PAGINATED),
    name: 'Listar status (paginado)',
    description: 'Permite listar status de forma paginada',
  },
  STATUS_CREATE: {
    code: extractPermission(Permissions.STATUS_CREATE),
    name: 'Criar status',
    description: 'Permite criar status',
  },
  STATUS_UPDATE: {
    code: extractPermission(Permissions.STATUS_UPDATE),
    name: 'Atualizar status',
    description: 'Permite atualizar status',
  },
  STATUS_DELETE: {
    code: extractPermission(Permissions.STATUS_DELETE),
    name: 'Deletar status',
    description: 'Permite deletar status',
  },
  PAYMENT_METHOD_FIND_ALL_PAGINATED: {
    code: extractPermission(Permissions.PAYMENT_METHOD_FIND_ALL_PAGINATED),
    name: 'Listar métodos de pagamento (paginado)',
    description: 'Permite listar métodos de pagamento de forma paginada',
  },
  PAYMENT_METHOD_CREATE: {
    code: extractPermission(Permissions.PAYMENT_METHOD_CREATE),
    name: 'Criar método de pagamento',
    description: 'Permite criar métodos de pagamento',
  },
  PAYMENT_METHOD_UPDATE: {
    code: extractPermission(Permissions.PAYMENT_METHOD_UPDATE),
    name: 'Atualizar método de pagamento',
    description: 'Permite atualizar métodos de pagamento',
  },
  PAYMENT_METHOD_DELETE: {
    code: extractPermission(Permissions.PAYMENT_METHOD_DELETE),
    name: 'Deletar método de pagamento',
    description: 'Permite deletar métodos de pagamento',
  },
  PAYMENT_METHOD_CHANGE_ACTIVATION: {
    code: extractPermission(Permissions.PAYMENT_METHOD_CHANGE_ACTIVATION),
    name: 'Alterar status de ativação',
    description: 'Muda o status de ativo de um método de pagamento',
  },
  DELIVERY_PRICE_FIND_ALL_PAGINATED: {
    code: extractPermission(Permissions.DELIVERY_PRICE_FIND_ALL_PAGINATED),
    name: 'Listar preços do frete (paginado)',
    description: 'Permite listar preço do frete de forma paginada',
  },
  DELIVERY_PRICE_CREATE: {
    code: extractPermission(Permissions.DELIVERY_PRICE_CREATE),
    name: 'Criar preço do frete',
    description: 'Permite criar preço do frete',
  },
  DELIVERY_PRICE_UPDATE: {
    code: extractPermission(Permissions.DELIVERY_PRICE_UPDATE),
    name: 'Atualizar preço do frete',
    description: 'Permite atualizar preço do frete',
  },
  DELIVERY_PRICE_DELETE: {
    code: extractPermission(Permissions.DELIVERY_PRICE_DELETE),
    name: 'Deletar preço do frete',
    description: 'Permite deletar preço do frete',
  },
  COMPANY_UPDATE_SETTINGS: {
    code: extractPermission(Permissions.COMPANY_UPDATE_SETTINGS),
    name: 'Atualizar configurações',
    description: 'Atualizar as configurações do estabelecimento',
  },
  COMPANY_VIEW_OPENING_HOUR: {
    code: extractPermission(Permissions.COMPANY_VIEW_OPENING_HOUR),
    name: 'Visualizar os horários de funcionamento',
    description:
      'Permite visualizar os horários de funcionamento de um estabelecimento',
  },
};

export const FUNCTIONALITIES: FunctionalityProps[] = Object.values(
  functionalitiesMapper,
);
