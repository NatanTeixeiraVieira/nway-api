import { DomainEvent } from '@/shared/domain/events/domain-event';
import { Id } from '@/shared/domain/vos/id.vo';
import { MessageBrokerRabbitMQService } from '@/shared/infra/services/message-broker/rabbitmq/message-broker.rabbitmq.service';
import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';

class TestEvent implements DomainEvent {
  ocurredAt: Date = new Date();
  eventVersion: number = 1;

  constructor(readonly aggregateId: Id) {}
}

describe('MessageBrokerRabbitMQService integration tests', () => {
  let sut: MessageBrokerRabbitMQService;
  let connection: AmqpConnection;

  beforeEach(async () => {
    connection = new AmqpConnection({
      uri: process.env.RABBITMQ_URI,
      connectionInitOptions: { wait: true },
      logger: {
        log: () => {},
        error: () => {},
        warn: () => {},
        debug: () => {},
      },
    });

    await connection.init();
    const { channel } = connection;
    await channel.assertExchange('test-exchange', 'direct', { durable: false });
    await channel.assertQueue('test-queue', { durable: false });
    await channel.purgeQueue('test-queue');
    await channel.bindQueue('test-queue', 'test-exchange', 'TestEvent');

    sut = new MessageBrokerRabbitMQService(connection);
  });

  afterEach(async () => {
    try {
      await connection.managedConnection.close();
    } catch (error) {}
  });

  describe('publish', () => {
    it('should publish the event to the channel', async () => {
      const event = new TestEvent(Id.ensure());
      await sut.publishEvent(event);

      const message: any = await new Promise((resolve) => {
        connection.channel.consume('test-queue', (message) => {
          resolve(message);
        });
      });
      const messageObj = JSON.parse(message.content.toString());
      expect(messageObj).toEqual({
        ocurredAt: event.ocurredAt.toISOString(),
        eventVersion: 1,
        aggregateId: {
          value: event.aggregateId.value,
        },
      });
    });
  });
});
