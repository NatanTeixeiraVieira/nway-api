import { EventEmitter } from '@/shared/domain/events/event-emitter';

describe('EventEmitter unit tests', () => {
  let eventEmitter: EventEmitter;

  beforeEach(() => {
    eventEmitter = new EventEmitter();
  });

  it('should execute listener synchronously', async () => {
    const listener = jest.fn();
    eventEmitter.on('test', listener);

    await eventEmitter.emitAsync('test');

    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('should execute async listener', async () => {
    const listener = jest.fn().mockResolvedValue(undefined);
    eventEmitter.on('test', listener);

    await eventEmitter.emitAsync('test');

    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('should execute multiple listeners', async () => {
    const listener1 = jest.fn();
    const listener2 = jest.fn();
    eventEmitter.on('test', listener1);
    eventEmitter.on('test', listener2);

    await eventEmitter.emitAsync('test');

    expect(listener1).toHaveBeenCalledTimes(1);
    expect(listener2).toHaveBeenCalledTimes(1);
  });

  it('should pass arguments to listeners', async () => {
    const listener = jest.fn();
    eventEmitter.on('test', listener);

    await eventEmitter.emitAsync('test', 'arg1', 'arg2');

    expect(listener).toHaveBeenCalledWith('arg1', 'arg2');
  });

  it('should not throw when no listeners are registered', async () => {
    await expect(eventEmitter.emitAsync('test')).resolves.not.toThrow();
  });
});
