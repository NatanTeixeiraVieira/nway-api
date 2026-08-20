import { MAX_ITEM_QUANTITY } from '@/shared/domain/constants/limits';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsUUID,
  Max,
  Min,
} from 'class-validator';

export class AddCartItemDto {
  @ApiProperty({ description: 'Product ID' })
  @IsUUID()
  productId: string;

  @ApiPropertyOptional({ description: 'Quantity to add', default: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(MAX_ITEM_QUANTITY)
  quantity?: number;

  @ApiPropertyOptional({
    description:
      'Whether to hard-replace the current cart (all items from a different establishment) with this product',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  replace?: boolean;
}
