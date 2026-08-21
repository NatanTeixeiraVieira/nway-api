import { EstablishmentRegisteredEvent } from '@/core/establishment/company/domain/events/establishment-registered.event';
import { OnEvent } from '@/shared/application/decorators/on-event.decorator';
import { EventHandler } from '@/shared/application/handlers/event-handler';
import { Logger } from '@nestjs/common';

export class PublishEstablishmentRegisteredInQueueHandler implements EventHandler {
  private readonly logger = new Logger(
    PublishEstablishmentRegisteredInQueueHandler.name,
  );

  // TODO Publish the event to the queue - the class is named for something it
  // does not do yet. The previous body was a debug log of the whole event,
  // `email` included; the id alone is enough to correlate.
  @OnEvent(EstablishmentRegisteredEvent.name)
  async handle(event: EstablishmentRegisteredEvent): Promise<void> {
    this.logger.debug(
      `Establishment registered: ${event.aggregateId.value} (not published yet)`,
    );
  }
}
