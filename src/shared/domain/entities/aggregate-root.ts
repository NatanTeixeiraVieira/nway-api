import {
  Audit,
  BaseProps,
  ConstructorProps,
  Entity,
} from '@/shared/domain/entities/entity';
import { DomainEvent } from '@/shared/domain/events/domain-event';
import { EventEmitter } from '@/shared/domain/events/event-emitter';

export abstract class AggregateRoot<
  Props extends BaseProps,
  A extends Audit,
> extends Entity<Props, A> {
  protected events: Set<DomainEvent> = new Set<DomainEvent>();
  protected dispatchedEvents: Set<DomainEvent> = new Set<DomainEvent>();
  protected localMediator = new EventEmitter();

  constructor(props: ConstructorProps<Props, A>) {
    super(props);
    this.validate();
  }

  applyEvent(event: DomainEvent): void {
    this.events.add(event);
    this.localMediator.emit(event.constructor.name, event);
  }

  registerHandler(event: string, handler: (event: DomainEvent) => void): void {
    this.localMediator.on(event, handler);
  }

  markEventAsDispatched(event: DomainEvent): void {
    this.dispatchedEvents.add(event);
  }

  clearEvents(): void {
    this.events.clear();
    this.dispatchedEvents.clear();
  }

  hasErrors(): boolean {
    return this.notification.hasErrors();
  }

  get uncommittedEvents(): DomainEvent[] {
    return Array.from(this.events).filter(
      (event) => !this.dispatchedEvents.has(event),
    );
  }

  protected abstract validate(fields?: string[]): void;
}
