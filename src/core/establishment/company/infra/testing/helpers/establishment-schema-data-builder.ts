import { EstablishmentThemeSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment-theme.schema';
import { EstablishmentSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/establishment.schema';
import { FontSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/font.schema';
import { Id } from '@/shared/domain/vos/id.vo';
import { CitySchema } from '@/shared/infra/database/typeorm/schemas/city.schema';
import { PlanSchema } from '@/shared/infra/database/typeorm/schemas/plan.schema';
import { StateSchema } from '@/shared/infra/database/typeorm/schemas/state.schema';

export function EstablishmentSchemaDataBuilder(
  props?: Partial<EstablishmentSchema>,
): EstablishmentSchema {
  const defaults = {
    id: Id.ensure().value,
    name: 'Test Establishment',
    aggregate: Id.ensure(),
    subscriptionId: Id.ensure().value,
    openingHours: [],
    responsibleName: 'John Responsible',
    responsibleCpf: '12345678900',
    responsiblePhoneNumber: '11999999999',
    postalCode: '12345678',
    neighborhood: 'Center',
    street: 'Main Street',
    streetNumber: '123',
    city: new CitySchema({
      id: crypto.randomUUID(),
      name: 'city name',
      state: new StateSchema({
        id: crypto.randomUUID(),
        uf: 'TS',
        name: 'state',
        cities: [],
      }),
    }),
    complement: 'Apt 456',
    longitude: -46.633308,
    latitude: -23.55052,
    cnpj: '12345678000190',
    legalName: 'Test Corp Reason',
    establishmentPhoneNumber: '1133334444',
    slug: 'test-establishment',
    description: 'Test description',
    showRelatedProducts: true,
    active: true,
    nextDueDate: new Date('2024-12-31'),
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-02'),

    payerName: 'Payer Name',
    payerDocument: '98765432100',
    payerDocumentType: 'CPF',
    payerEmail: 'payer@example.com',
    theme: new EstablishmentThemeSchema({
      createdAt: new Date(),
      establishment: undefined as any,
      id: crypto.randomUUID(),
      updatedAt: new Date(),
      updatedBy: crypto.randomUUID(),
      primaryColor: '#FF0000',
      secondaryColor: '#00FF00',
      accentColor: '#0000FF',
      backgroundColor: '#FFFFFF',
      surfaceColor: '#F5F5F5',
      textPrimaryColor: '#000000',
      textSecondaryColor: '#666666',
      baseFontSize: 16,
      font: FontSchemaDataBuilder(),
    }),
    logoImagePath: '/path/to/logo.png',
    faviconImagePath: '/path/to/favicon.png',
    plan: new PlanSchema({
      id: Id.ensure().value,
      description: 'description test',
      // externalId: crypto.randomUUID().toString(),
      name: 'name test',
      price: 123,
    }),
  };

  return new EstablishmentSchema({ ...defaults, ...props });
}

export function FontSchemaDataBuilder(props?: Partial<FontSchema>) {
  const defaults = { id: crypto.randomUUID(), name: 'Arial' };

  return new FontSchema({ ...defaults, ...props });
}
