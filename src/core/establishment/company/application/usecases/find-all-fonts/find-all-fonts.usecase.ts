import {
  EstablishmentQuery,
  FindAllFonts,
} from '@/core/establishment/company/application/queries/establishment.query';
import {
  FindAllOutput,
  FindAllOutputMapper,
} from '@/shared/application/outputs/find-all';
import { UseCase } from '@/shared/application/usecases/use-case';

type Input = undefined;

export type FindAllFontsOutput = FindAllOutput<FindAllFonts>;

export class FindAllFontsUseCase implements UseCase<Input, FindAllFontsOutput> {
  constructor(private readonly establishmentQuery: EstablishmentQuery) {}

  async execute(): Promise<FindAllFontsOutput> {
    const [fonts, totalItems] = await this.establishmentQuery.findAllFonts();

    return FindAllOutputMapper.toOutput(fonts, totalItems);
  }
}
