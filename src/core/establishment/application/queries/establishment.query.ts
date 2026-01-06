export type GetInactiveUserIdByEmail = {
  id: string;
};

export interface EstablishmentQuery {
  cnpjExists(cnpj: string): Promise<boolean>;
  slugExists(slug: string): Promise<boolean>;
}
