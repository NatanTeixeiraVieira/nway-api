import { ProductReviewErrorCodeApp } from '@/core/product-catalog/product-review/application/error/code/product-review-error-code-app';
import { ProductReviewOutputMapper } from '@/core/product-catalog/product-review/application/outputs/product-review.output';
import { ProductReviewQuery } from '@/core/product-catalog/product-review/application/queries/product-review.query';
import { CreateProductReviewUseCase } from '@/core/product-catalog/product-review/application/usecases/create/create-product-review.usecase';
import { ProductReviewRepository } from '@/core/product-catalog/product-review/domain/repositories/product-review.repository';
import { ProductReviewDataBuilder } from '@/core/product-catalog/product-review/domain/testing/helpers/product-review-data-builder';
import {
  CustomerContext,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { BadRequestError } from '@/shared/application/errors/bad-request-error';
import { ConflictError } from '@/shared/application/errors/conflict-error';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

describe('CreateProductReviewUseCase unit tests', () => {
  let sut: CreateProductReviewUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let productReviewRepository: jest.Mocked<ProductReviewRepository>;
  let productReviewQuery: jest.Mocked<ProductReviewQuery>;
  let loggedUserService: jest.Mocked<LoggedUserService>;
  const productReviewOutputMapper = new ProductReviewOutputMapper();

  const customerId = Id.ensure();
  const productId = Id.ensure();

  const makeCustomer = (): CustomerContext => ({
    id: customerId.value,
    isEnabled: true,
    permissions: [],
    context: 'customer',
  });

  beforeEach(() => {
    jest.clearAllMocks();

    uow = {
      do: jest.fn(async (workFn) => await workFn(uow)),
      addAggregateRoot: jest.fn(),
      getAggregateRoots: jest.fn().mockReturnValue([]),
    } as unknown as jest.Mocked<UnitOfWork>;

    productReviewRepository = {
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findById: jest.fn(),
      findByCustomerAndProduct: jest.fn(),
    } as unknown as jest.Mocked<ProductReviewRepository>;

    productReviewQuery = {
      findByProductPaginated: jest.fn(),
      findRatingSummaries: jest.fn(),
      isEligibleToReview: jest.fn(),
    } as unknown as jest.Mocked<ProductReviewQuery>;

    loggedUserService = {
      getLoggedUser: jest.fn().mockReturnValue(makeCustomer()),
      setLoggedUser: jest.fn(),
    } as unknown as jest.Mocked<LoggedUserService>;

    sut = new CreateProductReviewUseCase(
      uow,
      productReviewRepository,
      productReviewQuery,
      loggedUserService,
      productReviewOutputMapper,
    );
  });

  it('should throw BadRequestError when the customer has no delivered order containing the product', async () => {
    productReviewQuery.isEligibleToReview.mockResolvedValueOnce(false);

    await expect(
      sut.execute({ productId: productId.value, rating: 5 }),
    ).rejects.toThrow(
      new BadRequestError(
        ProductReviewErrorCodeApp.PRODUCT_NOT_ELIGIBLE_FOR_REVIEW,
      ),
    );

    expect(productReviewRepository.create).not.toHaveBeenCalled();
  });

  it('should throw ConflictError when the customer already reviewed the product', async () => {
    productReviewQuery.isEligibleToReview.mockResolvedValueOnce(true);
    productReviewRepository.findByCustomerAndProduct.mockResolvedValueOnce(
      ProductReviewDataBuilder({ customerId, productId }),
    );

    await expect(
      sut.execute({ productId: productId.value, rating: 5 }),
    ).rejects.toThrow(
      new ConflictError(
        ProductReviewErrorCodeApp.PRODUCT_REVIEW_ALREADY_EXISTS,
      ),
    );

    expect(productReviewRepository.create).not.toHaveBeenCalled();
  });

  it('should create the review when the customer is eligible and has not reviewed yet', async () => {
    productReviewQuery.isEligibleToReview.mockResolvedValueOnce(true);
    productReviewRepository.findByCustomerAndProduct.mockResolvedValueOnce(
      null,
    );

    const output = await sut.execute({
      productId: productId.value,
      rating: 4,
    });

    expect(productReviewRepository.create).toHaveBeenCalledTimes(1);
    expect(output.rating).toBe(4);
  });
});
