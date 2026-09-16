import { Establishment } from '@/core/establishment/company/domain/entities/establishment.aggregate';
import { Color } from '@/core/establishment/company/domain/vos/color.vo';
import { Font } from '@/core/establishment/company/domain/vos/font.vo';
import { Responsible } from '@/core/establishment/company/domain/vos/responsible.vo';
import { Slug } from '@/core/establishment/company/domain/vos/slug.vo';
import { Theme } from '@/core/establishment/company/domain/vos/theme.vo';
import { Address } from '@/shared/domain/vos/address.vo';
import { Cnpj } from '@/shared/domain/vos/cnpj.vo';
import { Coordinates } from '@/shared/domain/vos/coordinates.vo';
import { Cpf } from '@/shared/domain/vos/cpf.vo';
import { Id } from '@/shared/domain/vos/id.vo';
import { PhoneNumber } from '@/shared/domain/vos/phone-number.vo';
import { PostalCode } from '@/shared/domain/vos/postal-code.vo';

export function EstablishmentDataBuilder(
  props?: Partial<Omit<Establishment, 'id'> & { id: string }>,
): Establishment {
  const responsible = Responsible.ensure({
    name: 'John Doe',
    cpf: Cpf.ensure('12345678909'),
    phoneNumber: PhoneNumber.ensure('5511987654321'),
  });

  const address = Address.ensure({
    postalCode: PostalCode.ensure('01310100'),
    neighborhood: 'Centro',
    street: 'Avenida Paulista',
    streetNumber: '1000',
    cityId: Id.ensure(),
  });

  const coordinates = Coordinates.ensure({
    latitude: -23.5505,
    longitude: -46.6333,
  });

  const cnpj = Cnpj.ensure('11222333000181');
  const phoneNumber = PhoneNumber.ensure('5511987654321');
  const slug = Slug.ensure('my-establishment');
  const planId = Id.ensure();
  const theme = ThemeDataBuilder();

  return new Establishment({
    name: 'My Establishment',
    responsible,
    address,
    coordinates,
    subscriptionId: null,
    cnpj,
    legalName: 'My Corporate Reason',
    phoneNumber,
    slug,
    payer: null,
    nextDueDate: null,
    description: null,
    showRelatedProducts: false,
    active: false,
    planId,
    theme,
    openingHours: [],
    audit: {
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    complement: null,
    logoImagePath: null,
    faviconImagePath: null,
    suspendedAt: null,
    suspensionExpiresAt: null,
    deactivatedAt: null,
    reactivationRequestedAt: null,
    reactivationToken: null,
    reactivationTokenCreatedAt: null,
    stripeCustomerId: null,
    ...props,
  });
}

export function ThemeDataBuilder(props?: Partial<Theme>): Theme {
  return Theme.ensure({
    primaryColor: Color.ensure('#3B82F6'),
    secondaryColor: Color.ensure('#F1F5F9'),
    accentColor: Color.ensure('#3B82F6'),
    backgroundColor: Color.ensure('#FAFAFA'),
    surfaceColor: Color.ensure('#FFFFFF'),
    textPrimaryColor: Color.ensure('#1E293B'),
    textSecondaryColor: Color.ensure('#64748B'),
    font: Font.ensure({
      name: 'Inter',
      size: 16,
    }),
    ...props,
  });
}
