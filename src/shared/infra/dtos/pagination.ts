import { Transform } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';

export enum PaginationOrderDirection {
  ASC = 'ASC',
  DESC = 'DESC',
}

export class PaginationQueryDto {
  @IsOptional()
  @Transform(({ value }) => {
    const page = Number(value);
    if (!page || page < 1) return 1;
    return page;
  })
  page: number = 1;

  @IsOptional()
  @Transform(({ value }) => {
    const limit = Number(value);
    if (!limit || limit < 1) return 20;
    if (limit > 100) return 100;
    return limit;
  })
  limit: number = 20;

  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value !== 'string' || value.trim() === '') {
      return undefined;
    }
    return value;
  })
  orderBy?: string;

  @IsOptional()
  @Transform(({ value }) => {
    if (!value) return undefined;
    return value.toLowerCase() === 'desc'
      ? PaginationOrderDirection.DESC
      : PaginationOrderDirection.ASC;
  })
  @IsEnum(PaginationOrderDirection)
  orderDirection?: PaginationOrderDirection;
}
