import { PaginationQueryDto } from '@/shared/infra/dtos/pagination';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean } from 'class-validator';

export class FindMyOrdersQueryDto extends PaginationQueryDto {
  @ApiProperty({
    description:
      "Filter by whether the order's current status is the establishment's final (delivered) status",
  })
  @Transform(({ value }) =>
    value === 'true' ? true : value === 'false' ? false : value,
  )
  // Required on purpose, unlike the establishment-side listing: the
  // customer's order list is always segmented into in-progress vs finished,
  // and the query applies the condition unconditionally.
  @IsBoolean()
  readonly isFinal: boolean;
}
