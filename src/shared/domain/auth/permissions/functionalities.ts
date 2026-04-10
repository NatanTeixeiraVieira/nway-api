import { FunctionalityProps } from '@/core/establishment/functionality/domain/functionality.entity';
import {
  extractPermission,
  Permissions,
} from '@/shared/domain/auth/permissions/permissions';

export const FUNCTIONALITIES = [
  {
    code: extractPermission(Permissions.CATEGORY_FIND_ALL_PAGINATED),
    name: 'Listar categorias (paginado)',
    description: 'Permite listar categorias de forma paginada',
  },
  {
    code: extractPermission(Permissions.CATEGORY_PRODUCTS),
    name: 'Listar produtos da categoria',
    description: 'Permite visualizar os produtos de uma categoria',
  },
  {
    code: extractPermission(Permissions.CATEGORY_REORDER_PRODUCTS),
    name: 'Reordenar produtos da categoria',
    description: 'Permite alterar a ordem dos produtos dentro de uma categoria',
  },
  {
    code: extractPermission(Permissions.CATEGORY_CREATE),
    name: 'Criar categoria',
    description: 'Permite criar categorias',
  },
  {
    code: extractPermission(Permissions.CATEGORY_UPDATE),
    name: 'Atualizar categoria',
    description: 'Permite atualizar categorias',
  },
  {
    code: extractPermission(Permissions.CATEGORY_REORDER),
    name: 'Reordenar categorias',
    description: 'Permite alterar a ordem das categorias',
  },
  {
    code: extractPermission(Permissions.CATEGORY_DELETE),
    name: 'Deletar categoria',
    description: 'Permite deletar categorias',
  },
  {
    code: extractPermission(Permissions.PRODUCT_CREATE),
    name: 'Criar produto',
    description: 'Permite criar produtos',
  },
  {
    code: extractPermission(Permissions.PRODUCT_UPDATE),
    name: 'Atualizar produto',
    description: 'Permite atualizar produtos',
  },
  {
    code: extractPermission(Permissions.PRODUCT_FIND_ALL_PAGINATED),
    name: 'Listar produtos (paginado)',
    description: 'Permite listar produtos de forma paginada',
  },
  {
    code: extractPermission(Permissions.PRODUCT_FIND_BY_ID),
    name: 'Buscar produto por ID',
    description: 'Permite buscar um produto específico pelo ID',
  },
] satisfies FunctionalityProps[];
