import { PaginationQueryDto } from '@/shared/infra/dtos/pagination';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class FindOrdersQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    description: 'Free-text search by order number, customer name or phone',
    example: 'João',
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
    description: 'Filter by order status ID',
  })
  @IsOptional()
  @IsUUID()
  readonly statusId?: string;

  @ApiPropertyOptional({
    description:
      "Filter by whether the order's current status is the establishment's final (delivered) status",
  })
  @IsOptional()
  @Transform(({ value }) =>
    value === 'true' ? true : value === 'false' ? false : value,
  )
  @IsBoolean()
  readonly isFinal?: boolean;

  @ApiPropertyOptional({
    description:
      'When isFinal=true, further narrows the result to canceled orders (true), delivered orders (false), or both (omitted)',
  })
  @IsOptional()
  @Transform(({ value }) =>
    value === 'true' ? true : value === 'false' ? false : value,
  )
  @IsBoolean()
  readonly canceled?: boolean;
}
