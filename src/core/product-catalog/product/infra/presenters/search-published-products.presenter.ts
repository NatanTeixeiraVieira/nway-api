import { SearchPublishedProductsOutput } from '@/core/product-catalog/product/application/usecases/search-published-products/search-published-products.usecase';
import { PaginationPresenter } from '@/shared/infra/presenters/pagination.presenter';
import { ApiProperty } from '@nestjs/swagger';

class PublishedProductCategoryPresenter {
  @ApiProperty({ description: 'Category ID' })
  id: string;

  @ApiProperty({ description: 'Category name' })
  name: string;
}

class PublishedProductPresenter {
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
    description:
      'Whether the original (non-discounted) price should be displayed struck through. False when there is no active promotion or the merchant opted out of showing it',
  })
  showOriginalPrice: boolean;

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
  categories: PublishedProductCategoryPresenter[];

  @ApiProperty({
    description:
      'Whether this product is favorited by the logged-in customer (always false for anonymous visitors)',
  })
  isFavorited: boolean;

  constructor(output: SearchPublishedProductsOutput['items'][number]) {
    this.id = output.id;
    this.name = output.name;
    this.description = output.description;
    this.price = output.price;
    this.finalPrice = output.finalPrice;
    this.discountPercent = output.discountPercent;
    this.showOriginalPrice = output.showOriginalPrice;
    this.mainImageUrl = output.mainImageUrl;
    this.canBeReviewed = output.canBeReviewed;
    this.averageRating = output.averageRating;
    this.reviewCount = output.reviewCount;
    this.categories = output.categories;
    this.isFavorited = output.isFavorited;
  }
}

export class SearchPublishedProductsPresenter extends PaginationPresenter<
  PublishedProductPresenter,
  SearchPublishedProductsOutput
> {
  constructor(output: SearchPublishedProductsOutput) {
    super(output, PublishedProductPresenter);
  }
}
