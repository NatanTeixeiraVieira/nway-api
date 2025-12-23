import { Cnpj } from '@/shared/domain/vos/cnpj.vo';
import { Cpf } from '@/shared/domain/vos/cpf.vo';
import { Email } from '@/shared/domain/vos/email.vo';
import { ValueObject } from '@/shared/domain/vos/value-object';

type PayerProps = {
  payerName: string;
  payerDocument: Cpf | Cnpj;
  payerEmail: Email;
};

export class Payer extends ValueObject {
  readonly payerName: string;
  readonly payerDocument: Cpf | Cnpj;
  readonly payerEmail: Email;

  constructor(props: PayerProps) {
    super();
    Object.assign(this, props);
  }
}
