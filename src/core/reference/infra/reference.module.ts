import { FindCitiesByStateUseCase } from '@/core/reference/application/usecases/find-cities-by-state/find-cities-by-state.usecase';
import { FindInfosByPostalCodeUseCase } from '@/core/reference/application/usecases/find-infos-by-postal-code/find-infos-by-postal-code.usecase';
import { FindAllStatesUseCase } from '@/core/reference/application/usecases/find-states/find-all-states.usecase';
import { ReferenceController } from '@/core/reference/infra/controllers/reference.controller';
import { Providers } from '@/shared/application/constants/providers';
import { CityQuery } from '@/shared/application/queries/city.query';
import { StateQuery } from '@/shared/application/queries/state.query';
import { PostalCodeService } from '@/shared/application/services/postal-code.service';
import { DatabaseModule } from '@/shared/infra/database/database.module';
import { PostalCodeModule } from '@/shared/infra/services/postal-code/postal-code.module';
import { Module } from '@nestjs/common';

@Module({
  imports: [PostalCodeModule, DatabaseModule],
  controllers: [ReferenceController],
  providers: [
    {
      provide: FindInfosByPostalCodeUseCase,
      useFactory: (postalCodeService: PostalCodeService) => {
        return new FindInfosByPostalCodeUseCase(postalCodeService);
      },
      inject: [Providers.POSTAL_CODE_SERVICE],
    },
    {
      provide: FindAllStatesUseCase,
      useFactory: (stateQuery: StateQuery) => {
        return new FindAllStatesUseCase(stateQuery);
      },
      inject: [Providers.STATE_QUERY],
    },
    {
      provide: FindCitiesByStateUseCase,
      useFactory: (cityQuery: CityQuery) => {
        return new FindCitiesByStateUseCase(cityQuery);
      },
      inject: [Providers.CITY_QUERY],
    },
  ],
})
export class ReferenceModule {}
