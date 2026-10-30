import {
  EditLockEditor,
  EditLockQuery,
} from '@/core/establishment/edit-lock/application/queries/edit-lock.query';
import { EditLockResourceTypes } from '@/core/establishment/edit-lock/domain/repositories/edit-lock.repository';
import {
  FindProductsPaginated,
  ProductQuery,
} from '@/core/product-catalog/product/application/queries/product.query';
import { computeActivePromotion } from '@/core/product-catalog/product/application/services/compute-active-promotion';
import {
  Contexts,
  LoggedUserService,
} from '@/shared/application/auth/services/logged-user.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { UnauthorizedError } from '@/shared/application/errors/unauthorized-error';
import { PaginationParams } from '@/shared/application/outputs/pagination';
import { StorageService } from '@/shared/application/services/storage.service';
import { UseCase } from '@/shared/application/usecases/use-case';

type Input = {
  pagination: PaginationParams;
  filters?: {
    search?: string;
    categoryId?: string;
    active?: boolean;
  };
};

export type FindProductsPaginatedOutput = Omit<
  FindProductsPaginated,
  'items'
> & {
  items: (Omit<
    FindProductsPaginated['items'][number],
    'mainImagePath' | 'promotionStartAt' | 'promotionEndAt'
  > & {
    mainImageUrl: string;
    /**
     * Whether the promotion is discounting the price right now. `promotionActive`
     * alone only says the promotion is configured — the date window decides
     * whether customers are actually being charged less, and that is computed
     * here so the panel and the storefront can never disagree.
     */
    promotionInEffect: boolean;
    editingBy: EditLockEditor | null;
  })[];
};

export class FindProductsPaginatedUseCase implements UseCase<
  Input,
  FindProductsPaginatedOutput
> {
  constructor(
    private readonly productQuery: ProductQuery,
    private readonly loggedUserService: LoggedUserService,
    private readonly storageService: StorageService,
    private readonly editLockQuery: EditLockQuery,
  ) {}

  async execute({
    pagination,
    filters,
  }: Input): Promise<FindProductsPaginatedOutput> {
    const loggedUser = this.loggedUserService.getLoggedUser(
      Contexts.COLLABORATOR,
    );

    if (!loggedUser) {
      throw new UnauthorizedError(ErrorCodeApp.LOGGED_USER_NOT_FOUND);
    }

    const products =
      await this.productQuery.findProductsByEstablishmentPaginated(
        loggedUser?.establishmentId,
        {
          ...pagination,
          orderBy: pagination.orderBy ?? 'createdAt',
          orderDirection: pagination.orderDirection ?? 'DESC',
        },
        filters,
      );

    const editors = await this.editLockQuery.findActiveEditors(
      loggedUser.establishmentId,
      EditLockResourceTypes.PRODUCT,
      products.items.map(({ id }) => id),
      loggedUser.id,
    );

    return this.toOutput(products, editors);
  }

  private toOutput(
    products: FindProductsPaginated,
    editors: Map<string, EditLockEditor>,
  ): FindProductsPaginatedOutput {
    return {
      ...products,
      items: products.items.map(
        ({ mainImagePath, promotionStartAt, promotionEndAt, ...rest }) => ({
          ...rest,
          mainImageUrl: this.storageService.getUrl(mainImagePath),
          promotionInEffect: !!computeActivePromotion({
            price: rest.price,
            promotionType: rest.promotionType,
            promotionValue: rest.promotionValue,
            promotionActive: rest.promotionActive,
            promotionStartAt,
            promotionEndAt,
          }),
          editingBy: editors.get(rest.id) ?? null,
        }),
      ),
    };
  }
}
