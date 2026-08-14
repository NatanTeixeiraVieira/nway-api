import { PaginationQueryDto } from '@/shared/infra/dtos/pagination';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';

const REVIEW_SORT_OPTIONS = [
  'rating_desc',
  'rating_asc',
  'recent',
  'oldest',
] as const;

export class FindProductReviewsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    description: 'Sort order for the reviews list',
    enum: REVIEW_SORT_OPTIONS,
  })
  @IsOptional()
  @IsIn(REVIEW_SORT_OPTIONS)
  readonly sortBy?: (typeof REVIEW_SORT_OPTIONS)[number];
}
