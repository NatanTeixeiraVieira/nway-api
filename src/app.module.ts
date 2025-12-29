import { EnvConfigModule } from '@/shared/infra/env-config/env-config.module';
import { CnpjServiceModule } from '@/shared/infra/services/cnpj/cnpj-service.module';
import { HttpModule } from '@/shared/infra/services/http/http.module';
import { Module } from '@nestjs/common';

@Module({
  imports: [HttpModule, EnvConfigModule, CnpjServiceModule],
})
export class AppModule {}
