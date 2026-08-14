import { FindFavoritesPaginatedOutput } from '@/core/customer/favorite/application/usecases/find-paginated/find-favorites-paginated.usecase';
import { PaginationPresenter } from '@/shared/infra/presenters/pagination.presenter';
import { ApiProperty } from '@nestjs/swagger';

class FavoriteProductCategoryPresenter {
  @ApiProperty({ description: 'Category ID' })
  id: string;

  @ApiProperty({ description: 'Category name' })
  name: string;
}

class FavoriteProductPresenter {
  @ApiProperty({ description: 'Product ID' })
  id: string;

  @ApiProperty({ description: 'Product name' })
  name: string;

  @ApiProperty({ description: 'Product description' })
  description: string | null;

  @ApiProperty({ description: 'Product original price' })
  price: number;

  @ApiProperty({
    description:
      'Product effective price, considering an active promotion if any (equal to price when there is none)',
  })
  finalPrice: number;

  @ApiProperty({
    description:
      'Discount percent of the currently active promotion, null when there is none',
  })
  discountPercent: number | null;

  @ApiProperty({
    description: 'Product main image URL, null when there is no image',
  })
  mainImageUrl: string | null;

  @ApiProperty({
    description: 'Whether this product can be reviewed by customers',
  })
  canBeReviewed: boolean;

  @ApiProperty({
    description:
      'Average rating (1-5), null when the product cannot be reviewed',
  })
  averageRating: number | null;

  @ApiProperty({ description: 'Total number of reviews' })
  reviewCount: number;

  @ApiProperty({ description: 'Categories infos' })
  categories: FavoriteProductCategoryPresenter[];

  @ApiProperty({
    description:
      "Slug of the establishment that owns this product, used to build the product's storefront URL",
  })
  establishmentSlug: string;

  constructor(output: FindFavoritesPaginatedOutput['items'][number]) {
    this.id = output.id;
    this.name = output.name;
    this.description = output.description;
    this.price = output.price;
    this.finalPrice = output.finalPrice;
    this.discountPercent = output.discountPercent;
    this.mainImageUrl = output.mainImageUrl;
    this.canBeReviewed = output.canBeReviewed;
    this.averageRating = output.averageRating;
    this.reviewCount = output.reviewCount;
    this.categories = output.categories;
    this.establishmentSlug = output.establishmentSlug;
  }
}

export class FindFavoritesPaginatedPresenter extends PaginationPresenter<
  FavoriteProductPresenter,
  FindFavoritesPaginatedOutput
> {
  constructor(output: FindFavoritesPaginatedOutput) {
    super(output, FavoriteProductPresenter);
  }
}
