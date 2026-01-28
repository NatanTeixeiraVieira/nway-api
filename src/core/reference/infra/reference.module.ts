import { FindInfosByPostalCodeUseCase } from '@/core/reference/application/usecases/find-infos-by-postal-code/find-infos-by-postal-code.usecase';
import { ReferenceController } from '@/core/reference/infra/controllers/reference.controller';
import { Providers } from '@/shared/application/constants/providers';
import { PostalCodeService } from '@/shared/application/services/postal-code.service';
import { PostalCodeModule } from '@/shared/infra/services/postal-code/postal-code.module';
import { Module } from '@nestjs/common';

@Module({
  imports: [PostalCodeModule],
  controllers: [ReferenceController],
  providers: [
    {
      provide: FindInfosByPostalCodeUseCase,
      useFactory: (postalCodeService: PostalCodeService) => {
        return new FindInfosByPostalCodeUseCase(postalCodeService);
      },
      inject: [Providers.POSTAL_CODE_SERVICE],
    },
  ],
})
export class ReferenceModule {}
