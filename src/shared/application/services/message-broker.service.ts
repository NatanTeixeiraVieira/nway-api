import { DomainEvent } from '@/shared/domain/events/domain-event';

export interface MessageBroker {
  publishEvent(event: DomainEvent): Promise<void>;
}
