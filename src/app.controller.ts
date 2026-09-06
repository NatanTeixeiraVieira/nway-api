import { Public } from '@/shared/infra/auth/decorators/authentication.decorator';
import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class AppController {
  @Public()
  @Get()
  check() {
    return { status: 'ok' };
  }
}
