import { DomainEvent } from '@/shared/domain/events/domain-event';

export interface EventHandler {
  handle(event: DomainEvent): Promise<void>;
}
