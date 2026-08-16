import { PaginationQueryDto } from '@/shared/infra/dtos/pagination';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class ListEstablishmentsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Search by name, email or CNPJ' })
  @IsOptional()
  @IsString()
  search?: string;
}
