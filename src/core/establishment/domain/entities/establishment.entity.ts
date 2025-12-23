import { Payer } from '@/core/establishment/domain/vos/payer.vo';
import { Responsible } from '@/core/establishment/domain/vos/responsible.vo';
import { Slug } from '@/core/establishment/domain/vos/slug.vo';
import { RootEntity } from '@/shared/domain/entities/root-entity';
import { Address } from '@/shared/domain/vos/address.vo';
import { Cnpj } from '@/shared/domain/vos/cnpj.vo';
import { Coordinates } from '@/shared/domain/vos/coordinates.vo';
import { Id } from '@/shared/domain/vos/id.vo';
import { PhoneNumber } from '@/shared/domain/vos/phone-number.vo';

type Audit = {
  createdAt: Date;
  updatedAt: Date;
};

type EstablishmentProps = {
  name: string;
  responsible: Responsible;
  address: Address;
  coordinates: Coordinates;
  cnpj: Cnpj;
  corporateReason: string;
  establishmentPhoneNumber: PhoneNumber;
  slug: Slug;
  payer: Payer | null;
  nextDueDate: Date | null;
  description: string | null;
  showRelatedProducts: boolean;
  active: boolean;
  planId: Id;
  complement: string | null;
};

type EstablishmentCreateCommand = {};

export interface Establishment extends EstablishmentProps {}

export class Establishment extends RootEntity<EstablishmentProps, Audit> {}
