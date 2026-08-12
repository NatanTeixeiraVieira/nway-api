import { PaginationQueryDto } from '@/shared/infra/dtos/pagination';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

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
}
