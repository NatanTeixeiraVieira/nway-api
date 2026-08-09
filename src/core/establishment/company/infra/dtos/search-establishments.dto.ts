import { PaginationQueryDto } from '@/shared/infra/dtos/pagination';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export class SearchEstablishmentsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    description: 'Free-text search by establishment name or description',
    example: 'pizza',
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
    description: 'Filter by state ID',
  })
  @IsOptional()
  @IsUUID()
  readonly stateId?: string;

  @ApiPropertyOptional({
    description: 'Filter by city ID',
  })
  @IsOptional()
  @IsUUID()
  readonly cityId?: string;
}
