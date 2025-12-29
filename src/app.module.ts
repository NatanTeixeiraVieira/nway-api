import { EnvConfigModule } from '@/shared/infra/env-config/env-config.module';
import { HttpModule } from '@/shared/infra/services/http/http.module';
import { Module } from '@nestjs/common';

@Module({
  imports: [HttpModule, EnvConfigModule],
})
export class AppModule {}
