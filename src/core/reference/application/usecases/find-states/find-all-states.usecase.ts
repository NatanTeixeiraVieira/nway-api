import {
  FindAllStates,
  StateQuery,
} from '@/shared/application/queries/state.query';
import { UseCase } from '@/shared/application/usecases/use-case';

type Input = undefined;

type FindAllOutput<T> = {
  items: T[];
  meta: {
    totalItems: number;
  };
};

export type FindAllStatesOutput = FindAllOutput<FindAllStates>;

export class FindAllStatesUseCase implements UseCase<
  Input,
  FindAllStatesOutput
> {
  constructor(private readonly stateQuery: StateQuery) {}

  async execute(): Promise<FindAllStatesOutput> {
    const [postalCodeInfos, totalItems] = await this.stateQuery.findAll();

    return {
      items: postalCodeInfos,
      meta: {
        totalItems,
      },
    };
  }
}
