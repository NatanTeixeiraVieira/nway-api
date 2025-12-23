import { Establishment } from '@/core/establishment/domain/entities/establishment.entity';
import { Responsible } from '@/core/establishment/domain/vos/responsible.vo';
import { Slug } from '@/core/establishment/domain/vos/slug.vo';
import { Address } from '@/shared/domain/vos/address.vo';
import { Cnpj } from '@/shared/domain/vos/cnpj.vo';
import { Coordinates } from '@/shared/domain/vos/coordinates.vo';
import { Cpf } from '@/shared/domain/vos/cpf.vo';
import { Id } from '@/shared/domain/vos/id.vo';
import { PhoneNumber } from '@/shared/domain/vos/phone-number.vo';
import { PostalCode } from '@/shared/domain/vos/postal-code.vo';

export function EstablishmentDataBuilder(
  props?: Partial<Establishment & { id: string }>,
): Establishment {
  const responsible = new Responsible({
    responsibleName: 'John Doe',
    responsibleCpf: new Cpf('12345678909'),
    responsiblePhoneNumber: new PhoneNumber('5511987654321'),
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

  return new Establishment({
    name: 'My Establishment',
    responsible,
    address,
    coordinates,
    cnpj,
    corporateReason: 'My Corporate Reason',
    establishmentPhoneNumber: phoneNumber,
    slug,
    payer: null,
    nextDueDate: null,
    description: null,
    showRelatedProducts: false,
    active: false,
    planId,
    complement: null,
    ...props,
  });
}
