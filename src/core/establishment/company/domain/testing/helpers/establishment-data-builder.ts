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
  const responsible = new Responsible({
    name: 'John Doe',
    cpf: new Cpf('12345678909'),
    phoneNumber: new PhoneNumber('5511987654321'),
  });

  const address = new Address({
    postalCode: new PostalCode('01310100'),
    neighborhood: 'Centro',
    street: 'Avenida Paulista',
    streetNumber: '1000',
    cityId: new Id(),
  });

  const coordinates = new Coordinates({
    latitude: -23.5505,
    longitude: -46.6333,
  });

  const cnpj = new Cnpj('11222333000181');
  const phoneNumber = new PhoneNumber('5511987654321');
  const slug = new Slug('my-establishment');
  const planId = new Id();
  const theme = ThemeDataBuilder();

  return new Establishment({
    name: 'My Establishment',
    responsible,
    address,
    coordinates,
    cnpj,
    corporateReason: 'My Corporate Reason',
    phoneNumber,
    slug,
    payer: null,
    nextDueDate: null,
    description: null,
    showRelatedProducts: false,
    active: false,
    planId,
    theme,
    audit: {
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    complement: null,
    logoImagePath: null,
    ...props,
  });
}

export function ThemeDataBuilder(props?: Partial<Theme>): Theme {
  return new Theme({
    primaryColor: new Color('#3B82F6'),
    secondaryColor: new Color('#F1F5F9'),
    accentColor: new Color('#E0EAFF'),
    backgroundColor: new Color('#FAFAFA'),
    surfaceColor: new Color('#FFFFFF'),
    textPrimaryColor: new Color('#1E293B'),
    textSecondaryColor: new Color('#64748B'),
    font: new Font({
      name: 'Inter',
      size: 16,
    }),
    ...props,
  });
}
