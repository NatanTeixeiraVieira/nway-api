import { PaginationQueryDto } from '@/shared/infra/dtos/pagination';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  MaxLength,
} from 'class-validator';

export class SearchProductsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    description: 'Free-text search by product name or description',
    example: 'camiseta',
    maxLength: 150,
  })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  @Transform(({ value }) =>
    typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined,
  )
  readonly search?: string;

  @ApiPropertyOptional({
    description: 'Filter by category ID',
  })
  @IsOptional()
  @IsUUID()
  readonly categoryId?: string;

  @ApiPropertyOptional({
    description: 'Filter by minimum effective (post-discount) price',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  readonly minPrice?: number;

  @ApiPropertyOptional({
    description: 'Filter by maximum effective (post-discount) price',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  readonly maxPrice?: number;

  @ApiPropertyOptional({
    description: 'Sort by effective (post-discount) price',
    examples: ['price_asc', 'price_desc'],
  })
  @IsOptional()
  @IsIn(['price_asc', 'price_desc'])
  readonly sortBy?: 'price_asc' | 'price_desc';
}
