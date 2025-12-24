import { Audit } from '@/shared/domain/entities/entity';
import { RootEntity } from '@/shared/domain/entities/root-entity';
import { DomainEvent } from '@/shared/domain/events/domain-event';
import { Id } from '@/shared/domain/vos/id.vo';

class StubEvent implements DomainEvent {
  readonly ocurredAt: Date;
  readonly eventVersion: number = 1;

  constructor(
    readonly entityId: Id,
    readonly name: string,
  ) {
    this.ocurredAt = new Date();
    this.name;
  }
}

type StubRootEntityProps = {
  name: string;
  field1?: string;
};

interface StubRootEntity extends StubRootEntityProps {}

class StubRootEntity extends RootEntity<StubRootEntityProps, Audit> {
  constructor(props: StubRootEntityProps) {
    super(props);
    this.registerHandler(StubEvent.name, this.onStubEvent.bind(this));
  }

  protected validate(): void {}

  operation() {
    this.props.name = this.name.toUpperCase();
    this.applyEvent(new StubEvent(this.id, this.name));
  }

  onStubEvent(event: StubEvent) {
    this.field1 = event.name;
  }
}

describe('RootEntity unit tests', () => {
  it('should dispatch events', () => {
    const id = new Id();
    const entity = new StubRootEntity({ name: 'Test name' });
    entity.operation();
    expect(entity.field1).toBe('TEST NAME');
  });
});
