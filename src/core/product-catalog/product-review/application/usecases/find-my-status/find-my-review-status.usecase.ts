import { ProductReviewQuery } from '@/core/product-catalog/product-review/application/queries/product-review.query';
import { ProductReviewRepository } from '@/core/product-catalog/product-review/domain/repositories/product-review.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  productId: string;
};

export type FindMyReviewStatusOutput = {
  review: { id: string; rating: number } | null;
  eligible: boolean;
};

export class FindMyReviewStatusUseCase implements UseCase<
  Input,
  FindMyReviewStatusOutput
> {
  constructor(
    private readonly productReviewRepository: ProductReviewRepository,
    private readonly productReviewQuery: ProductReviewQuery,
    private readonly loggedUserService: LoggedUserService,
  ) {}

  async execute(input: Input): Promise<FindMyReviewStatusOutput> {
    const loggedUser = this.loggedUserService.getLoggedUser(Contexts.CUSTOMER);

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const customerId = Id.ensure(loggedUser.id);
    const productId = Id.ensure(input.productId);

    const review = await this.productReviewRepository.findByCustomerAndProduct(
      customerId,
      productId,
    );

    if (review) {
      return {
        review: { id: review.id.value, rating: review.rating },
        eligible: false,
      };
    }

    const eligible = await this.productReviewQuery.isEligibleToReview(
      customerId,
      productId,
    );

    return { review: null, eligible };
  }
}
