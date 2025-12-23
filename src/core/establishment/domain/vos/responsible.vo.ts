import { Cpf } from '@/shared/domain/vos/cpf.vo';
import { PhoneNumber } from '@/shared/domain/vos/phone-number.vo';
import { ValueObject } from '@/shared/domain/vos/value-object';

type ResponsibleProps = {
  responsibleName: string;
  responsibleCpf: Cpf;
  responsiblePhoneNumber: PhoneNumber;
};

export class Responsible extends ValueObject {
  readonly responsibleName: string;
  readonly responsibleCpf: Cpf;
  readonly responsiblePhoneNumber: PhoneNumber;

  constructor(props: ResponsibleProps) {
    super();
    Object.assign(this, props);
  }
}
