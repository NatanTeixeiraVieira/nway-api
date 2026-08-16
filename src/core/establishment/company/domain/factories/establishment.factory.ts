import {
  Establishment,
  EstablishmentAudit,
  EstablishmentProps,
} from '@/core/establishment/company/domain/entities/establishment.aggregate';
import { Color } from '@/core/establishment/company/domain/vos/color.vo';
import {
  Font,
  FontProps,
} from '@/core/establishment/company/domain/vos/font.vo';
import { Responsible } from '@/core/establishment/company/domain/vos/responsible.vo';
import { Slug } from '@/core/establishment/company/domain/vos/slug.vo';
import {
  Theme,
  ThemeProps,
} from '@/core/establishment/company/domain/vos/theme.vo';
import { ConstructorProps } from '@/shared/domain/entities/entity';
import { Address } from '@/shared/domain/vos/address.vo';
import { Cnpj } from '@/shared/domain/vos/cnpj.vo';
import { Coordinates } from '@/shared/domain/vos/coordinates.vo';
import { Cpf } from '@/shared/domain/vos/cpf.vo';
import { Id } from '@/shared/domain/vos/id.vo';
import { PhoneNumber } from '@/shared/domain/vos/phone-number.vo';
import { PostalCode } from '@/shared/domain/vos/postal-code.vo';

export type EstablishmentRegisterCommand = {
  postalCode: string;
  cityId: Id;
  neighborhood: string;
  street: string;
  streetNumber: string;
  complement?: string | null;
  cnpj: string;
  longitude: number;
  latitude: number;
  legalName: string;
  establishmentPhoneNumber: string;
  establishmentName: string;
  planId: Id;
  responsibleCpf: string;
  responsibleName: string;
  responsiblePhoneNumber: string;
  slug: string;
};

export class EstablishmentFactory {
  static registerFromCommand(
    command: EstablishmentRegisterCommand,
  ): Establishment {
    const postalCode = this.createPostalCode(command.postalCode);
    const address = this.createAddress({
      cityId: command.cityId,
      neighborhood: command.neighborhood,
      postalCode,
      street: command.street,
      streetNumber: command.streetNumber,
    });
    const cnpj = this.createCnpj(command.cnpj);
    const coordinates = this.createCoordinates({
      latitude: command.latitude,
      longitude: command.longitude,
    });
    const phoneNumber = this.createPhoneNumber(
      command.establishmentPhoneNumber,
    );
    const responsible = this.createResponsible({
      cpf: command.responsibleCpf,
      name: command.responsibleName,
      phoneNumber: command.responsiblePhoneNumber,
    });
    const slug = this.createSlug(command.slug);
    const theme = this.createTheme({
      primaryColor: new Color('#3B82F6'),
      secondaryColor: new Color('#F1F5F9'),
      accentColor: new Color('#E0EAFF'),
      backgroundColor: new Color('#FAFAFA'),
      surfaceColor: new Color('#FFFFFF'),
      textPrimaryColor: new Color('#1E293B'),
      textSecondaryColor: new Color('#64748B'),
      font: {
        name: 'Inter',
        size: 16,
      },
    });

    const establishment = new Establishment({
      active: false,
      address,
      complement: command.complement ?? null,
      subscriptionId: null,
      cnpj,
      coordinates,
      legalName: command.legalName,
      description: null,
      phoneNumber,
      name: command.establishmentName,
      nextDueDate: null,
      payer: null,
      planId: command.planId,
      responsible,
      showRelatedProducts: false,
      slug,
      logoImagePath: null,
      faviconImagePath: null,
      theme,
      openingHours: [],
      suspendedAt: null,
      suspensionExpiresAt: null,
      deactivatedAt: null,
      reactivationRequestedAt: null,
      reactivationToken: null,
      reactivationTokenCreatedAt: null,
      stripeCustomerId: null,
      audit: {
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });

    return establishment;
  }

  static createFromProps(
    props: ConstructorProps<EstablishmentProps, EstablishmentAudit>,
  ): Establishment {
    const establishment = new Establishment({
      ...props,
      audit: props.audit,
    });

    return establishment;
  }

  static createPostalCode(value: string): PostalCode {
    return new PostalCode(value);
  }

  static createAddress(props: {
    cityId: Id;
    neighborhood: string;
    postalCode: PostalCode;
    street: string;
    streetNumber: string;
  }): Address {
    return new Address(props);
  }

  static createCnpj(value: string): Cnpj {
    return new Cnpj(value);
  }

  static createCoordinates(props: {
    latitude: number;
    longitude: number;
  }): Coordinates {
    return new Coordinates(props);
  }

  static createPhoneNumber(value: string): PhoneNumber {
    return new PhoneNumber(value);
  }

  static createResponsible(props: {
    cpf: string;
    name: string;
    phoneNumber: string;
  }): Responsible {
    const cpf = new Cpf(props.cpf);
    const phoneNumber = new PhoneNumber(props.phoneNumber);

    return new Responsible({
      cpf,
      name: props.name,
      phoneNumber,
    });
  }

  static createSlug(value: string): Slug {
    return new Slug(value);
  }

  static createTheme(
    theme?: Omit<ThemeProps, 'font'> & { font?: FontProps },
  ): Theme {
    const font = new Font({
      name: theme?.font?.name ?? 'Inter',
      size: theme?.font?.size ?? 16,
    });
    return new Theme({
      primaryColor: theme?.primaryColor ?? new Color('#3B82F6'),
      secondaryColor: theme?.secondaryColor ?? new Color('#F1F5F9'),
      accentColor: theme?.accentColor ?? new Color('#E0EAFF'),
      backgroundColor: theme?.backgroundColor ?? new Color('#FAFAFA'),
      surfaceColor: theme?.surfaceColor ?? new Color('#FFFFFF'),
      textPrimaryColor: theme?.textPrimaryColor ?? new Color('#1E293B'),
      textSecondaryColor: theme?.textSecondaryColor ?? new Color('#64748B'),
      font,
    });
  }
}
