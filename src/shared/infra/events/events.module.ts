import { EventDispatcher } from '@/shared/domain/events/event-dispatcher';
import { EventEmitter } from '@/shared/domain/events/event-emitter';
import { Global, Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';

@Global()
@Module({
  imports: [EventEmitterModule.forRoot()],
  providers: [
    EventEmitter,
    {
      provide: EventDispatcher,
      useFactory: (eventEmitter: EventEmitter) => {
        return new EventDispatcher(eventEmitter);
      },
      inject: [EventEmitter],
    },
  ],
  exports: [EventDispatcher],
})
export class EventsModule {}
