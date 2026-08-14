import { ProductReviewErrorCodeApp } from '@/core/product-catalog/product-review/application/error/code/product-review-error-code-app';
import { ProductReviewOutputMapper } from '@/core/product-catalog/product-review/application/outputs/product-review.output';
import { UpdateProductReviewUseCase } from '@/core/product-catalog/product-review/application/usecases/update/update-product-review.usecase';
import { ProductReviewRepository } from '@/core/product-catalog/product-review/domain/repositories/product-review.repository';
import { ProductReviewDataBuilder } from '@/core/product-catalog/product-review/domain/testing/helpers/product-review-data-builder';
import {
  CustomerContext,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { NotFoundError } from '@/shared/application/errors/not-found-error';
import { UnitOfWork } from '@/shared/domain/repositories/unit-of-work';
import { Id } from '@/shared/domain/vos/id.vo';

describe('UpdateProductReviewUseCase unit tests', () => {
  let sut: UpdateProductReviewUseCase;
  let uow: jest.Mocked<UnitOfWork>;
  let productReviewRepository: jest.Mocked<ProductReviewRepository>;
  let loggedUserService: jest.Mocked<LoggedUserService>;
  const productReviewOutputMapper = new ProductReviewOutputMapper();

  const customerId = Id.ensure();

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

    loggedUserService = {
      getLoggedUser: jest.fn().mockReturnValue(makeCustomer()),
      setLoggedUser: jest.fn(),
    } as unknown as jest.Mocked<LoggedUserService>;

    sut = new UpdateProductReviewUseCase(
      uow,
      productReviewRepository,
      loggedUserService,
      productReviewOutputMapper,
    );
  });

  it('should update the rating of the own review', async () => {
    const review = ProductReviewDataBuilder({ customerId, rating: 3 });
    productReviewRepository.findById.mockResolvedValueOnce(review);

    const output = await sut.execute({ id: review.id.value, rating: 5 });

    expect(productReviewRepository.update).toHaveBeenCalledWith(review);
    expect(output.rating).toBe(5);
  });

  it('should throw NotFoundError when trying to update a review that does not belong to the customer', async () => {
    productReviewRepository.findById.mockResolvedValueOnce(null);

    await expect(
      sut.execute({ id: Id.ensure().value, rating: 5 }),
    ).rejects.toThrow(
      new NotFoundError(ProductReviewErrorCodeApp.PRODUCT_REVIEW_NOT_FOUND),
    );

    expect(productReviewRepository.update).not.toHaveBeenCalled();
  });
});
