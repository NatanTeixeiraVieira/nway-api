import { Id } from '@/shared/domain/vos/id.vo';

export interface DomainEvent {
  entityId: Id;
  ocurredAt: Date;
  eventVersion: number;
}
