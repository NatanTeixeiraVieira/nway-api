import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { INestApplicationContext } from '@nestjs/common';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { ServerOptions } from 'socket.io';

export class SocketIoAdapter extends IoAdapter {
  constructor(
    app: INestApplicationContext,
    private readonly envConfigService: EnvConfigService,
  ) {
    super(app);
  }

  createIOServer(port: number, options?: ServerOptions) {
    const cors = {
      origin: this.envConfigService.getOrigin(),
      credentials: true,
    };

    return super.createIOServer(port, { ...options, cors });
  }
}
