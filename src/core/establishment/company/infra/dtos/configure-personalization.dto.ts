import { FileDto } from '@/shared/infra/dtos/file.dto';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  Length,
  Max,
  MaxLength,
  ValidateNested,
} from 'class-validator';

class FontDto {
  @ApiProperty({
    description: 'Establishment font ID',
    maxLength: 150,
  })
  @IsUUID()
  @IsNotEmpty()
  id: string;

  @ApiProperty({
    description: 'Establishment font size',
    maxLength: 150,
  })
  @IsPositive()
  @IsNotEmpty()
  @Max(50)
  size: number;
}

class CongigurePersonalizationDto {
  @ApiProperty({
    description: 'Establishment trade name',
    maxLength: 150,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name: string;

  @ApiProperty({
    description: 'Establishment description',
    maxLength: 2000,
  })
  @IsString()
  @IsOptional()
  @MaxLength(2000)
  description: string | null;

  @ApiProperty({ description: 'Show related products in product details' })
  @IsBoolean()
  showRelatedProducts: boolean;

  @ApiProperty({
    description: 'Establishment primary color',
    maxLength: 7,
    minLength: 7,
  })
  @IsString()
  @IsNotEmpty()
  @Length(7)
  primaryColor: string;

  @ApiProperty({
    description: 'Establishment secondary color',
    maxLength: 7,
    minLength: 7,
  })
  @IsString()
  @IsNotEmpty()
  @Length(7)
  secondaryColor: string;

  @ApiProperty({
    description: 'Establishment accent color',
    maxLength: 7,
    minLength: 7,
  })
  @IsString()
  @IsNotEmpty()
  @Length(7)
  accentColor: string;

  @ApiProperty({
    description: 'Establishment background color',
    maxLength: 7,
    minLength: 7,
  })
  @IsString()
  @IsNotEmpty()
  @Length(7)
  backgroundColor: string;

  @ApiProperty({
    description: 'Establishment surface color',
    maxLength: 7,
    minLength: 7,
  })
  @IsString()
  @IsNotEmpty()
  @Length(7)
  surfaceColor: string;

  @ApiProperty({
    description: 'Establishment text primary color',
    maxLength: 7,
    minLength: 7,
  })
  @IsString()
  @IsNotEmpty()
  @Length(7)
  textPrimaryColor: string;

  @ApiProperty({
    description: 'Establishment text secondary color',
    maxLength: 7,
    minLength: 7,
  })
  @IsString()
  @IsNotEmpty()
  @Length(7)
  textSecondaryColor: string;

  @ApiProperty({ description: 'Establishment font DTO' })
  @IsNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => FontDto)
  font: FontDto;
}

export class CongiguraPersonalizationMultipartDto {
  @ApiProperty({ description: 'Configure personalization DTO' })
  @IsNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => CongigurePersonalizationDto)
  dto: CongigurePersonalizationDto;

  @ApiProperty({ description: 'Establishment logo image' })
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => FileDto)
  logoImage: FileDto[] | null;

  @ApiProperty({ description: 'Establishment favicon image' })
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => FileDto)
  faviconImage: FileDto[] | null;
}
