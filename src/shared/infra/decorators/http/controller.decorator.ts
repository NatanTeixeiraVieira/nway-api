import {
  applyDecorators,
  ControllerOptions,
  Controller as NestController,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

function createControllerFromOptions(
  options: ControllerOptions,
): ClassDecorator {
  if (!options.version) options.version = '1';

  if (options.path) {
    if (typeof options.path === 'string') {
      return applyDecorators(ApiTags(options.path), NestController(options));
    }

    return applyDecorators(
      ...options.path.map((p) => ApiTags(p)),
      NestController(options),
    );
  }

  return applyDecorators(NestController(options));
}

export function Controller(arg: string | ControllerOptions): ClassDecorator {
  if (typeof arg === 'string') {
    return createControllerFromOptions({ path: arg });
  }

  return createControllerFromOptions(arg);
}
