import {
  FindAllOutput,
  FindAllOutputMapper,
} from '@/shared/application/outputs/find-all';
import {
  CityQuery,
  FindAllCitiesByState,
} from '@/shared/application/queries/city.query';
import { UseCase } from '@/shared/application/usecases/use-case';

type Input = {
  stateId: string;
};

export type FindCitiesByStateOutput = FindAllOutput<FindAllCitiesByState>;

export class FindCitiesByStateUseCase implements UseCase<
  Input,
  FindCitiesByStateOutput
> {
  constructor(private readonly cityQuery: CityQuery) {}

  async execute(input: Input): Promise<FindCitiesByStateOutput> {
    const [postalCodeInfos, totalItems] = await this.cityQuery.findAllByStateId(
      input.stateId,
    );

    return FindAllOutputMapper.toOutput(postalCodeInfos, totalItems);
  }
}
