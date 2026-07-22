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

export type PersonalizationSettings = {
  id: string;
  name: string;
  description: string | null;
  logoImagePath: string | null;
  faviconImagePath: string | null;
  showRelatedProducts: boolean | null;
  theme: {
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    backgroundColor: string;
    surfaceColor: string;
    textPrimaryColor: string;
    textSecondaryColor: string;
    font: { id: string; name: string };
    baseFontSize: number;
  };
};

export type EstablishmentSettings = {
  id: string;
  name: string;
  description: string | null;
  slug: string;
};

export type FindWeekday = {
  id: string;
  name: string;
  shortName: string;
};

export type FindAllOpeningHours = {
  id: string;
  name: string;
  openingHours: {
    id: string;
    startDate: string;
    endDate: string;
  }[];
};

export type FindAllOpeningHoursOptions = {
  establishmentId: Id;
};

export interface EstablishmentQuery {
  cnpjExists(cnpj: string): Promise<boolean>;
  slugExists(slug: string): Promise<boolean>;
  findFontById(fontId: Id): Promise<FindFontById | null>;
  findAllFonts(): Promise<[FindAllFonts[], number]>;
  findPersonalizationSettings(
    establishmentId: Id,
  ): Promise<PersonalizationSettings | null>;
  findEstablishmentSettings(
    establishmentId: Id,
  ): Promise<EstablishmentSettings | null>;
  findWeekdayById(weekdayId: Id): Promise<FindWeekday | null>;
  findWeekdays(): Promise<[FindWeekday[], number]>;
  findAllOpeningHours(
    options: FindAllOpeningHoursOptions,
  ): Promise<[FindAllOpeningHours[], number]>;
}
