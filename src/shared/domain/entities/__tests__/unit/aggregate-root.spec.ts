import { AggregateRoot } from '@/shared/domain/entities/aggregate-root';
import { Audit } from '@/shared/domain/entities/entity';
import { DomainEvent } from '@/shared/domain/events/domain-event';
import { Id } from '@/shared/domain/vos/id.vo';

class StubEvent implements DomainEvent {
  readonly ocurredAt: Date;
  readonly eventVersion: number = 1;

  constructor(
    readonly aggregateId: Id,
    readonly name: string,
  ) {
    this.ocurredAt = new Date();
  }
}

class AnotherStubEvent implements DomainEvent {
  readonly ocurredAt: Date;
  readonly eventVersion: number = 1;

  constructor(
    readonly aggregateId: Id,
    readonly value: number,
  ) {
    this.ocurredAt = new Date();
  }
}

type StubAggregateRootProps = {
  name: string;
  field1?: string;
  field2?: number;
};

interface StubAggregateRoot extends StubAggregateRootProps {}

class StubAggregateRoot extends AggregateRoot<StubAggregateRootProps, Audit> {
  constructor(props: StubAggregateRootProps) {
    super(props);
    this.registerHandler(StubEvent.name, this.onStubEvent.bind(this));
    this.registerHandler(
      AnotherStubEvent.name,
      this.onAnotherStubEvent.bind(this),
    );
  }

  protected validate(): void {}

  operation() {
    this.props.name = this.name.toUpperCase();
    this.applyEvent(new StubEvent(this.id, this.name));
  }

  onStubEvent(event: StubEvent) {
    this.field1 = event.name;
  }

  onAnotherStubEvent(event: AnotherStubEvent) {
    this.field2 = event.value;
  }
}

describe('AggregateRoot unit tests', () => {
  it('should dispatch events', () => {
    const entity = new StubAggregateRoot({ name: 'Test name' });
    entity.operation();
    expect(entity.field1).toBe('TEST NAME');
  });

  it('should add event to uncommitted events when applying', () => {
    const entity = new StubAggregateRoot({ name: 'Test' });
    const event = new StubEvent(entity.id, 'Test Event');

    entity.applyEvent(event);

    expect(entity.uncommittedEvents).toHaveLength(1);
    expect(entity.uncommittedEvents[0]).toBe(event);
  });

  it('should mark event as dispatched and remove from uncommitted', () => {
    const entity = new StubAggregateRoot({ name: 'Test' });
    const event = new StubEvent(entity.id, 'Test Event');

    entity.applyEvent(event);
    expect(entity.uncommittedEvents).toHaveLength(1);

    entity.markEventAsDispatched(event);
    expect(entity.uncommittedEvents).toHaveLength(0);
  });

  it('should return only uncommitted events', () => {
    const entity = new StubAggregateRoot({ name: 'Test' });
    const event1 = new StubEvent(entity.id, 'Event 1');
    const event2 = new AnotherStubEvent(entity.id, 100);

    entity.applyEvent(event1);
    entity.applyEvent(event2);
    entity.markEventAsDispatched(event1);

    const uncommitted = entity.uncommittedEvents;

    expect(uncommitted).toHaveLength(1);
    expect(uncommitted[0]).toBe(event2);
  });

  it('should clear all events', () => {
    const entity = new StubAggregateRoot({ name: 'Test' });
    const event1 = new StubEvent(entity.id, 'Event 1');
    const event2 = new AnotherStubEvent(entity.id, 100);

    entity.applyEvent(event1);
    entity.applyEvent(event2);
    entity.markEventAsDispatched(event1);

    entity.clearEvents();

    expect(entity.uncommittedEvents).toHaveLength(0);
  });

  it('should return true when has errors', () => {
    const entity = new StubAggregateRoot({ name: 'Test' });
    entity.notification.addError('Test error', 'name');

    expect(entity.hasErrors()).toBeTruthy();
  });

  it('should return false when has no errors', () => {
    const entity = new StubAggregateRoot({ name: 'Test' });

    expect(entity.hasErrors()).toBeFalsy();
  });
});
