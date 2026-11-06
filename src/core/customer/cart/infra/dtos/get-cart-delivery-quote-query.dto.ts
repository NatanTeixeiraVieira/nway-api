import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, Matches } from 'class-validator';

export class GetCartDeliveryQuoteQueryDto {
  @ApiPropertyOptional({
    description:
      'Postal code to quote when the customer has no default address (numbers only). Ignored if a default address exists',
    example: '01001000',
  })
  @IsOptional()
  @Matches(/^\d{8}$/)
  readonly postalCode?: string;
}
