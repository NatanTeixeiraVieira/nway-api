import { MessageBroker } from '@/shared/application/services/message-broker.service';
import { DomainEvent } from '@/shared/domain/events/domain-event';
import { EventsMessageBrokerConfig } from '@/shared/infra/services/message-broker/rabbitmq/events-message-broker-config';
import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';

export class MessageBrokerRabbitMQService implements MessageBroker {
  constructor(private readonly conn: AmqpConnection) {}

  async publishEvent(event: DomainEvent): Promise<void> {
    const config = EventsMessageBrokerConfig[event.constructor.name];
    await this.conn.publish(config.exchange, config.routingKey, event);
  }
}
