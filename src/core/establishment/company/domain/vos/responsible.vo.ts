import { Cpf } from '@/shared/domain/vos/cpf.vo';
import { PhoneNumber } from '@/shared/domain/vos/phone-number.vo';
import { ValueObject } from '@/shared/domain/vos/value-object';

type ResponsibleProps = {
  name: string;
  cpf: Cpf;
  phoneNumber: PhoneNumber;
};

export class Responsible extends ValueObject {
  readonly name: string;
  readonly cpf: Cpf;
  readonly phoneNumber: PhoneNumber;

  constructor(props: ResponsibleProps) {
    super();
    Object.assign(this, props);
  }
}
