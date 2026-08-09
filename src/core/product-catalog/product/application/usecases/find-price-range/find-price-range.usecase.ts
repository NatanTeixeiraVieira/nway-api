import {
  FindPriceRange,
  ProductQuery,
} from '@/core/product-catalog/product/application/queries/product.query';
import { UseCase } from '@/shared/application/usecases/use-case';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  establishmentId: string;
};

export type FindPriceRangeOutput = FindPriceRange | null;

export class FindPriceRangeUseCase implements UseCase<
  Input,
  FindPriceRangeOutput
> {
  constructor(private readonly productQuery: ProductQuery) {}

  async execute({ establishmentId }: Input): Promise<FindPriceRangeOutput> {
    return await this.productQuery.findPriceRangeByEstablishmentId(
      Id.ensure(establishmentId),
    );
  }
}
