import {
  FindAllFunctionalities,
  FunctionalityQuery,
} from '@/core/establishment/functionality/application/queries/functionality.query';
import {
  FindAllOutput,
  FindAllOutputMapper,
} from '@/shared/application/outputs/find-all';
import { UseCase } from '@/shared/application/usecases/use-case';

export type FindAllRolesFuncionalitiesOutput =
  FindAllOutput<FindAllFunctionalities>;

export class FindAllRolesFuncionalitiesUseCase implements UseCase<
  undefined,
  FindAllRolesFuncionalitiesOutput
> {
  constructor(private readonly functionalityQuery: FunctionalityQuery) {}

  async execute(): Promise<FindAllRolesFuncionalitiesOutput> {
    const [functionalities, total] =
      await this.functionalityQuery.findAllFunctionalities();

    return FindAllOutputMapper.toOutput(functionalities, total);
  }
}
