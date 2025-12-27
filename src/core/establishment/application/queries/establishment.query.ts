export type GetInactiveUserIdByEmail = {
  id: string;
};

export interface EstablishmentQuery {
  isEmailVerified(email: string): Promise<boolean>;
  cnpjExists(cnpj: string): Promise<boolean>;
  slugExists(slug: string): Promise<boolean>;
  // getWeekdayById(id: string): Promise<GetWeekdayById | null>;
}
