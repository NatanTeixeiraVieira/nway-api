import { PaginationQueryDto } from '@/shared/infra/dtos/pagination';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class ListEstablishmentsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    description: 'Search by name, email or CNPJ',
    maxLength: 150,
  })
  @IsOptional()
  // Matches the other three search DTOs, which all trim and cap at 150. This
  // one fed an unbounded ILIKE straight from the query string.
  @Transform(({ value }) =>
    typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined,
  )
  @IsString()
  @MaxLength(150)
  search?: string;
}
