import { EstablishmentRegisteredEvent } from '@/core/establishment/company/domain/events/establishment-registered.event';
import { OnEvent } from '@/shared/application/decorators/on-event.decorator';
import { EventHandler } from '@/shared/application/handlers/event-handler';

export class PublishEstablishmentRegisteredInQueueHandler implements EventHandler {
  @OnEvent(EstablishmentRegisteredEvent.name)
  async handle(event: EstablishmentRegisteredEvent): Promise<void> {
    console.log(
      '🚀 ~ PublishEstablishmentRegisteredInQueueHandler ~ handle ~ event:',
      event,
    );
  }
}
