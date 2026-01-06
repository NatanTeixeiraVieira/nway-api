import { applyDecorators } from '@nestjs/common';
import { OnEvent as NestjsOnEvent } from '@nestjs/event-emitter';

export function OnEvent(event: string) {
  return applyDecorators(NestjsOnEvent(event));
}
