import { Id } from '@/shared/domain/vos/id.vo';

export interface DomainEvent {
  aggregateId: Id;
  ocurredAt: Date;
  eventVersion: number;
}

export interface IntegrationEvent<T = unknown> {
  eventVersion: number;
  occurredAt: Date;
  payload: T;
  eventName: string;
}
