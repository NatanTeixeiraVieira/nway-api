import { Id } from '@/shared/domain/vos/id.vo';

export type GetInactiveUserIdByEmail = {
  id: string;
};

export type FindFontById = {
  id: string;
  name: string;
};

export type FindAllFonts = {
  id: string;
  name: string;
};

export interface EstablishmentQuery {
  cnpjExists(cnpj: string): Promise<boolean>;
  slugExists(slug: string): Promise<boolean>;
  findFontById(fontId: Id): Promise<FindFontById | null>;
  findAllFonts(): Promise<[FindAllFonts[], number]>;
}
