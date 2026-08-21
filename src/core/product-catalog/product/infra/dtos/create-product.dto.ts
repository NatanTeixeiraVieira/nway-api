import { MAX_PRODUCT_PRICE } from '@/shared/domain/constants/limits';
import { PRODUCT_MAX_IMAGES } from '@/core/product-catalog/product/domain/vos/image.vo';
import { CustomFieldType } from '@/core/product-catalog/product/domain/entities/custom-field.entity';
import { PromotionType } from '@/core/product-catalog/product/domain/vos/promotion.vo';
import { FileDto } from '@/shared/infra/dtos/file.dto';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsDate,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsPositive,
  IsString,
  IsUUID,
  Min,
  Max,
  MaxLength,
  MinLength,
  Validate,
  ValidateNested,
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'radioCustomFieldOptionsCount', async: false })
class RadioCustomFieldOptionsCountConstraint implements ValidatorConstraintInterface {
  validate(options: unknown, args: ValidationArguments): boolean {
    const field = args.object as CustomFieldDto;

    if (field.fieldType !== 'radio') return true;
    if (!Array.isArray(options)) return false;

    return options.length >= 2 && options.length <= 5;
  }

  defaultMessage(): string {
    return 'A radio custom field must have between 2 and 5 options';
  }
}

class CustomFieldOptionDto {
  @ApiPropertyOptional({
    description: 'Existing option id (omit when creating a new option)',
  })
  @IsOptional()
  @IsUUID()
  id?: string;

  @ApiProperty({ description: 'Option label' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  label: string;

  @ApiProperty({ description: 'Option display order' })
  @IsInt()
  @Min(0)
  displayOrder: number;
}

class CustomFieldDto {
  @ApiPropertyOptional({
    description: 'Existing custom field id (omit when creating a new field)',
  })
  @IsOptional()
  @IsUUID()
  id?: string;

  @ApiProperty({ description: 'Custom field label' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  label: string;

  @ApiProperty({
    description: 'Custom field type',
    examples: ['text', 'radio'],
  })
  @IsNotEmpty()
  @IsEnum(['text', 'radio'])
  fieldType: CustomFieldType;

  @ApiProperty({ description: 'Whether the customer must answer this field' })
  @IsBoolean()
  @IsNotEmpty()
  required: boolean;

  @ApiProperty({ description: 'Custom field display order' })
  @IsInt()
  @Min(0)
  displayOrder: number;

  @ApiProperty({
    description: 'Options (required only for radio fields, 2 to 5 items)',
    type: [CustomFieldOptionDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CustomFieldOptionDto)
  @Validate(RadioCustomFieldOptionsCountConstraint)
  options: CustomFieldOptionDto[];
}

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
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Max(MAX_PRODUCT_PRICE)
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

  @ApiProperty({
    description: 'Product price',
    maximum: MAX_PRODUCT_PRICE,
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @IsNotEmpty()
  @Max(MAX_PRODUCT_PRICE)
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
  @ArrayMaxSize(50)
  @IsUUID('4', { each: true })
  categories: string[];

  @ApiProperty({ description: 'Product promotion' })
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => PromotionDto)
  promotion: PromotionDto | null;

  @ApiProperty({
    description: 'Product custom fields',
    type: [CustomFieldDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CustomFieldDto)
  customFields: CustomFieldDto[];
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
  @ArrayMaxSize(PRODUCT_MAX_IMAGES)
  images: FileDto[] | null;
}
