import { Audit, BaseProps, Entity } from '@/shared/domain/entities/entity';
import { DomainEvent } from '@/shared/domain/events/domain-event';
import EventEmitter from 'events';

export abstract class RootEntity<
  Props extends BaseProps,
  A extends Audit,
> extends Entity<Props, A> {
  events: Set<DomainEvent> = new Set<DomainEvent>();
  localMediator = new EventEmitter();

  applyEvent(event: DomainEvent) {
    this.events.add(event);
    this.localMediator.emit(event.constructor.name, event);
  }

  registerHandler(event: string, handler: (event: DomainEvent) => void) {
    this.localMediator.on(event, handler);
  }
}
