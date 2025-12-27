import { DomainEvent } from '@/shared/domain/events/domain-event';
import { Id } from '@/shared/domain/vos/id.vo';

type EstablishmentRegisteredEventProps = {
  aggregateId: Id;
  email: string;
  password: string;
};

export class EstablishmentRegisteredEvent implements DomainEvent {
  readonly aggregateId: Id;
  readonly ocurredAt: Date;
  readonly eventVersion: number;
  readonly email: string;
  readonly password: string;

  constructor(props: EstablishmentRegisteredEventProps) {
    Object.assign(this, props);
    this.ocurredAt = new Date();
    this.eventVersion = 1;
  }
}
