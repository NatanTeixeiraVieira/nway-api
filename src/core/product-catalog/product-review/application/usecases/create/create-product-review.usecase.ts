import { ProductReviewErrorCodeApp } from '@/core/product-catalog/product-review/application/error/code/product-review-error-code-app';
import {
  ProductReviewOutput,
  ProductReviewOutputMapper,
} from '@/core/product-catalog/product-review/application/outputs/product-review.output';
import { ProductReviewQuery } from '@/core/product-catalog/product-review/application/queries/product-review.query';
import { ProductReview } from '@/core/product-catalog/product-review/domain/entities/product-review.aggregate';
import { ProductReviewRepository } from '@/core/product-catalog/product-review/domain/repositories/product-review.repository';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { BadRequestError } from '@/shared/application/errors/bad-request-error';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { EntityValidationError } from '@/shared/application/errors/entity-validation-error';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { UseCase } from '@/shared/application/usecases/use-case';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

type Input = {
  productId: string;
  rating: number;
};

export class CreateProductReviewUseCase implements UseCase<
  Input,
  ProductReviewOutput
> {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly productReviewRepository: ProductReviewRepository,
    private readonly productReviewQuery: ProductReviewQuery,
    private readonly loggedUserService: LoggedUserService,
    private readonly productReviewOutputMapper: ProductReviewOutputMapper,
  ) {}

  async execute(input: Input): Promise<ProductReviewOutput> {
    const loggedUser = this.loggedUserService.getLoggedUser(Contexts.CUSTOMER);

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const customerId = Id.ensure(loggedUser.id);
    const productId = Id.ensure(input.productId);

    const eligible = await this.productReviewQuery.isEligibleToReview(
      customerId,
      productId,
    );

    if (!eligible) {
      throw new BadRequestError(
        ProductReviewErrorCodeApp.PRODUCT_NOT_ELIGIBLE_FOR_REVIEW,
      );
    }

    const existingReview =
      await this.productReviewRepository.findByCustomerAndProduct(
        customerId,
        productId,
      );

    if (existingReview) {
      throw new ConflictError(
        ProductReviewErrorCodeApp.PRODUCT_REVIEW_ALREADY_EXISTS,
      );
    }

    const review = ProductReview.create({
      customerId,
      productId,
      rating: input.rating,
    });

    if (review.hasErrors()) {
      throw new EntityValidationError(review.notification.toJSON());
    }

    await this.uow.do(async () => {
      await this.productReviewRepository.create(review);
    });

    return this.productReviewOutputMapper.toOutput(review);
  }
}
