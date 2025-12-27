import { Id } from '@/shared/domain/vos/id.vo';

export interface DomainEvent {
  aggregateId: Id;
  ocurredAt: Date;
  eventVersion: number;
}
