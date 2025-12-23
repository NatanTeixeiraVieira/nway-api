import { Id } from '@/shared/domain/vos/id.vo';
import { PostalCode } from '@/shared/domain/vos/postal-code.vo';
import { ValueObject } from '@/shared/domain/vos/value-object';

type AddressProps = {
  postalCode: PostalCode;
  neighborhood: string;
  street: string;
  streetNumber: string;
  cityId: Id;
};

export class Address extends ValueObject {
  readonly postalCode: PostalCode;
  readonly neighborhood: string;
  readonly street: string;
  readonly streetNumber: string;
  readonly cityId: Id;

  constructor(props: AddressProps) {
    super();
    Object.assign(this, props);
  }
}
