import {
  Establishment,
  EstablishmentAudit,
  EstablishmentProps,
} from '@/core/establishment/domain/entities/establishment.aggregate';
import { Responsible } from '@/core/establishment/domain/vos/responsible.vo';
import { Slug } from '@/core/establishment/domain/vos/slug.vo';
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
  corporateReason: string;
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

    const establishment = new Establishment({
      active: false,
      address,
      complement: command.complement ?? null,
      cnpj,
      coordinates,
      corporateReason: command.corporateReason,
      description: null,
      phoneNumber,
      name: command.establishmentName,
      nextDueDate: null,
      payer: null,
      planId: command.planId,
      responsible,
      showRelatedProducts: false,
      slug,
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

  private static createPostalCode(value: string): PostalCode {
    return new PostalCode(value);
  }

  private static createAddress(props: {
    cityId: Id;
    neighborhood: string;
    postalCode: PostalCode;
    street: string;
    streetNumber: string;
  }): Address {
    return new Address(props);
  }

  private static createCnpj(value: string): Cnpj {
    return new Cnpj(value);
  }

  private static createCoordinates(props: {
    latitude: number;
    longitude: number;
  }): Coordinates {
    return new Coordinates(props);
  }

  private static createPhoneNumber(value: string): PhoneNumber {
    return new PhoneNumber(value);
  }

  private static createResponsible(props: {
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

  private static createSlug(value: string): Slug {
    return new Slug(value);
  }
}
