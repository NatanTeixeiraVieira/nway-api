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
  Matches,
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
    example: '#22C55E',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/)
  primaryColor: string;

  @ApiProperty({
    description: 'Establishment secondary color',
    example: '#22C55E',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/)
  secondaryColor: string;

  @ApiProperty({
    description: 'Establishment accent color',
    example: '#22C55E',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/)
  accentColor: string;

  @ApiProperty({
    description: 'Establishment background color',
    example: '#22C55E',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/)
  backgroundColor: string;

  @ApiProperty({
    description: 'Establishment surface color',
    example: '#22C55E',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/)
  surfaceColor: string;

  @ApiProperty({
    description: 'Establishment text primary color',
    example: '#22C55E',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/)
  textPrimaryColor: string;

  @ApiProperty({
    description: 'Establishment text secondary color',
    example: '#22C55E',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/)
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
