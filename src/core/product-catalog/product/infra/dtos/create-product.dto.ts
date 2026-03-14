import { PromotionType } from '@/core/product-catalog/product/domain/vos/promotion.vo';
import { FileDto } from '@/shared/infra/dtos/file.dto';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';

class PromotionDto {
  @ApiProperty({
    description: 'Promotion type',
    examples: ['percent', 'value'],
  })
  @IsNotEmpty()
  @IsEnum(['percent', 'value'])
  type: PromotionType;

  @ApiProperty({ description: 'promotion value' })
  @IsNotEmpty()
  @IsPositive()
  value: number;

  @ApiProperty({ description: 'Show original price strikethrough' })
  @IsNotEmpty()
  @IsBoolean()
  showOriginal: boolean;

  @ApiProperty({ description: 'Promotion starts at date' })
  @IsNotEmpty()
  @Type(() => Date)
  @IsDate()
  startAt: Date;

  @ApiProperty({ description: 'Promotion ends at date' })
  @IsNotEmpty()
  @Type(() => Date)
  @IsDate()
  endAt: Date;

  @ApiProperty({ description: 'Promotion is active' })
  @IsNotEmpty()
  @IsBoolean()
  active: boolean;
}

class CreateProductDto {
  @ApiProperty({ description: 'Product name' })
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(250)
  name: string;

  @ApiProperty({ description: 'Product price' })
  @IsPositive()
  @IsNotEmpty()
  price: number;

  @ApiProperty({ description: 'Product description' })
  @IsString()
  @IsOptional()
  @MinLength(1)
  @MaxLength(5000)
  description: string | null;

  @ApiProperty({ description: 'Product is active' })
  @IsBoolean()
  @IsNotEmpty()
  active: boolean;

  @ApiProperty({ description: 'Product can be reviewed by customers' })
  @IsBoolean()
  @IsNotEmpty()
  canBeReviewed: boolean;

  @ApiProperty({ description: 'Product categories list' })
  @IsArray()
  @ArrayNotEmpty()
  @Type(() => String)
  categories: string[];

  @ApiProperty({ description: 'Product promotion' })
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => PromotionDto)
  promotion: PromotionDto | null;
}

export class CreateProductMultipartDto {
  @ApiProperty({ description: 'Product DTO' })
  @IsNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => CreateProductDto)
  dto: CreateProductDto;

  @ApiProperty({ description: 'product images' })
  @IsNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => FileDto)
  images: FileDto[] | null;
}
