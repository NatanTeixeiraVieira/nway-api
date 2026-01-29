import {
  FindAllOutput,
  FindAllOutputMapper,
} from '@/shared/application/outputs/find-all';
import {
  FindAllStates,
  StateQuery,
} from '@/shared/application/queries/state.query';
import { UseCase } from '@/shared/application/usecases/use-case';

type Input = undefined;

export type FindAllStatesOutput = FindAllOutput<FindAllStates>;

export class FindAllStatesUseCase implements UseCase<
  Input,
  FindAllStatesOutput
> {
  constructor(private readonly stateQuery: StateQuery) {}

  async execute(): Promise<FindAllStatesOutput> {
    const [postalCodeInfos, totalItems] = await this.stateQuery.findAll();

    return FindAllOutputMapper.toOutput(postalCodeInfos, totalItems);
  }
}
