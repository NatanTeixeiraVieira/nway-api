import { EventEmitter as EE } from 'events';

export class EventEmitter extends EE {
  async emitAsync(event: string | symbol, ...args: unknown[]): Promise<void> {
    const listeners = this.listeners(event);

    await Promise.all(
      listeners.map((listener) => Promise.resolve(listener(...args))),
    );
  }
}
