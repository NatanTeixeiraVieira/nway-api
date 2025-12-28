import { AggregateRoot } from '@/shared/domain/entities/aggregate-root';
import { Audit } from '@/shared/domain/entities/entity';
import { DomainEvent } from '@/shared/domain/events/domain-event';
import { EventDispatcher } from '@/shared/domain/events/event-dispatcher';
import { EventEmitter } from '@/shared/domain/events/event-emitter';
import { Id } from '@/shared/domain/vos/id.vo';

type StubAggregateProps = {};

class StubEvent implements DomainEvent {
  ocurredAt: Date;
  eventVersion: number;

  constructor(
    readonly aggregateId: Id,
    readonly name: string,
  ) {
    this.ocurredAt = new Date();
    this.eventVersion = 1;
  }
}

class StubAggregate extends AggregateRoot<StubAggregateProps, Audit> {
  action(name: string) {
    this.applyEvent(new StubEvent(this.id, name));
  }

  protected validate(): void {}
}

describe('EventDispatcher unit tests', () => {
  let dispatcher: EventDispatcher;

  beforeEach(() => {
    const eventEmitter = new EventEmitter();
    dispatcher = new EventDispatcher(eventEmitter);
  });

  it('should publish handler', async () => {
    expect.assertions(1);
    dispatcher.register(StubEvent.name, (event: StubEvent) => {
      expect(event.name).toBe('test');
    });

    const aggregate = new StubAggregate({});
    aggregate.action('test');
    await dispatcher.publish(aggregate);
    await dispatcher.publish(aggregate);
  });
});
