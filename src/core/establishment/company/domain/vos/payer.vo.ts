import { Email } from '@/shared/domain/vos/email.vo';
import { ValueObject } from '@/shared/domain/vos/value-object';

type PayerProps = {
  name: string;
  email: Email;
};

export class Payer extends ValueObject {
  readonly name: string;
  readonly email: Email;

  constructor(props: PayerProps) {
    super();
    Object.assign(this, props);
  }
}
