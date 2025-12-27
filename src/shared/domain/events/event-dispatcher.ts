import { Audit, BaseProps } from '@/shared/domain/entities/entity';
import { RootEntity } from '@/shared/domain/entities/root-entity';
import { EventEmitter } from '@/shared/domain/events/event-emitter';

export class EventDispatcher {
  constructor(private readonly eventEmitter: EventEmitter) {}

  register(event: string, handler: (...args: any[]) => void) {
    this.eventEmitter.on(event, handler);
  }

  async publish(rootEntity: RootEntity<BaseProps, Audit>) {
    for (const event of rootEntity.uncommittedEvents) {
      const eventClassName = event.constructor.name;
      await this.eventEmitter.emitAsync(eventClassName, event);
      rootEntity.markEventAsDispatched(event);
    }
  }
}
