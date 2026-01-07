import { DomainEvent } from '@/shared/domain/events/domain-event';
import { Id } from '@/shared/domain/vos/id.vo';
import { EventsMessageBrokerConfig } from '@/shared/infra/services/message-broker/rabbitmq/events-message-broker-config';
import { MessageBrokerRabbitMQService } from '@/shared/infra/services/message-broker/rabbitmq/message-broker.rabbitmq.service';
import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';

class TestEvent implements DomainEvent {
  ocurredAt: Date = new Date();
  eventVersion: number = 1;

  constructor(readonly aggregateId: Id) {}
}

describe('MessageBrokerRabbitMQService unit tests', () => {
  let sut: MessageBrokerRabbitMQService;
  let connection: jest.Mocked<AmqpConnection>;

  beforeEach(async () => {
    connection = {
      publish: jest.fn(),
    } as any;

    sut = new MessageBrokerRabbitMQService(connection);
  });

  describe('publish', () => {
    it('should publish the event to the channel', async () => {
      const event = new TestEvent(new Id());
      await sut.publishEvent(event);

      expect(connection.publish).toHaveBeenCalledWith(
        EventsMessageBrokerConfig[TestEvent.name].exchange,
        EventsMessageBrokerConfig[TestEvent.name].routingKey,
        event,
      );
    });
  });
});
