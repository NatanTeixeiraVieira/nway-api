import { EstablishmentRegisteredEvent } from '@/core/establishment/company/domain/events/establishment-registered.event';

export const EventsMessageBrokerConfig = {
  [EstablishmentRegisteredEvent.name]: {
    exchange: 'amq.direct',
    routingKey: EstablishmentRegisteredEvent.name,
  },

  /**
   * Used only to tests
   */
  TestEvent: {
    exchange: 'test-exchange',
    routingKey: 'TestEvent',
  },
} as const;
