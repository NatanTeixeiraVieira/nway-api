import { ProductReviewErrorCodeApp } from '@/core/product-catalog/product-review/application/error/code/product-review-error-code-app';
import {
  ProductReviewOutput,
  ProductReviewOutputMapper,
} from '@/core/product-catalog/product-review/application/outputs/product-review.output';
import { ProductReviewRepository } from '@/core/product-catalog/product-review/domain/repositories/product-review.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  id: string;
  rating: number;
};

export class UpdateProductReviewUseCase implements UseCase<
  Input,
  ProductReviewOutput
> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly productReviewRepository: ProductReviewRepository,
    private readonly loggedUserService: LoggedUserService,
    private readonly productReviewOutputMapper: ProductReviewOutputMapper,
  ) {}

  async execute(input: Input): Promise<ProductReviewOutput> {
    const loggedUser = this.loggedUserService.getLoggedUser(Contexts.CUSTOMER);

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const customerId = Id.ensure(loggedUser.id);

    const review = await this.productReviewRepository.findById(
      Id.ensure(input.id),
      customerId,
    );

    if (!review) {
      throw new NotFoundError(
        ProductReviewErrorCodeApp.PRODUCT_REVIEW_NOT_FOUND,
      );
    }

    review.updateRating(input.rating);

    if (review.hasErrors()) {
      throw new EntityValidationError(review.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.productReviewRepository.update(review);
    });

    return this.productReviewOutputMapper.toOutput(review);
  }
}
