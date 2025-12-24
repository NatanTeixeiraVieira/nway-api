import { Cnpj } from '@/shared/domain/vos/cnpj.vo';
import { Cpf } from '@/shared/domain/vos/cpf.vo';
import { Email } from '@/shared/domain/vos/email.vo';
import { ValueObject } from '@/shared/domain/vos/value-object';

type PayerProps = {
  name: string;
  document: Cpf | Cnpj;
  email: Email;
};

export class Payer extends ValueObject {
  readonly name: string;
  readonly document: Cpf | Cnpj;
  readonly email: Email;

  constructor(props: PayerProps) {
    super();
    Object.assign(this, props);
  }
}
