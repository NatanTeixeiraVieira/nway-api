import { AggregateRoot } from '@/shared/domain/entities/aggregate-root';
import { Audit, BaseProps } from '@/shared/domain/entities/entity';
import { EventEmitter } from '@/shared/domain/events/event-emitter';

export class EventDispatcher {
  constructor(private readonly eventEmitter: EventEmitter) {}

  // TODO Verificar a real necessidade do register
  register(event: string, handler: (...args: any[]) => void) {
    this.eventEmitter.on(event, handler);
  }

  async publish(aggregateRoot: AggregateRoot<BaseProps, Audit>) {
    for (const event of aggregateRoot.uncommittedEvents) {
      const eventClassName = event.constructor.name;
      await this.eventEmitter.emitAsync(eventClassName, event);
      aggregateRoot.markEventAsDispatched(event);
    }
  }
}
