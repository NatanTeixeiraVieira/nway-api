import { FindPublishedProductByIdOutput } from '@/core/product-catalog/product/application/usecases/find-published-product-by-id/find-published-product-by-id.usecase';
import { ApiProperty } from '@nestjs/swagger';

class PublishedProductCategoryPresenter {
  @ApiProperty({ description: 'Category ID' })
  id: string;

  @ApiProperty({ description: 'Category name' })
  name: string;
}

class PublishedProductImagePresenter {
  @ApiProperty({ description: 'Image ID' })
  id: string;

  @ApiProperty({ description: 'Image URL' })
  imageUrl: string;

  @ApiProperty({ description: 'Image position in the product gallery' })
  position: number;
}

class RelatedProductPresenter {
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
}

export class FindPublishedProductByIdPresenter {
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

  @ApiProperty({ description: 'Product images, ordered by position' })
  images: PublishedProductImagePresenter[];

  @ApiProperty({ description: 'Categories infos' })
  categories: PublishedProductCategoryPresenter[];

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

  @ApiProperty({
    description:
      'Whether this product is favorited by the logged-in customer (always false for anonymous visitors)',
  })
  isFavorited: boolean;

  @ApiProperty({
    description:
      'Other active products from the same establishment sharing at least one category, excluding this product. Always empty when the establishment has related products display disabled or there are no matches',
  })
  relatedProducts: RelatedProductPresenter[];

  constructor(output: FindPublishedProductByIdOutput) {
    this.id = output.id;
    this.name = output.name;
    this.description = output.description;
    this.price = output.price;
    this.finalPrice = output.finalPrice;
    this.discountPercent = output.discountPercent;
    this.showOriginalPrice = output.showOriginalPrice;
    this.images = output.images;
    this.categories = output.categories;
    this.canBeReviewed = output.canBeReviewed;
    this.averageRating = output.averageRating;
    this.reviewCount = output.reviewCount;
    this.isFavorited = output.isFavorited;
    this.relatedProducts = output.relatedProducts;
  }
}
