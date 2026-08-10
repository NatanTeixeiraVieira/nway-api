import { CustomerAddressOutput } from '@/core/customer/customer-addresses/application/outputs/customer-address.output';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CustomerAddressPresenter {
  @ApiProperty({ description: 'Customer address ID' })
  readonly id: string;

  @ApiProperty({ description: 'Address name' })
  readonly name: string;

  @ApiProperty({ description: 'Postal code' })
  readonly postalCode: string;

  @ApiProperty({ description: 'Street' })
  readonly street: string;

  @ApiPropertyOptional({ description: 'Street number', nullable: true })
  readonly streetNumber: string | null;

  @ApiPropertyOptional({ description: 'Complement', nullable: true })
  readonly complement: string | null;

  @ApiPropertyOptional({ description: 'Neighborhood', nullable: true })
  readonly neighborhood: string | null;

  @ApiProperty({ description: 'City ID' })
  readonly cityId: string;

  @ApiProperty({ description: 'Whether this is the default address' })
  readonly isDefault: boolean;

  constructor(output: CustomerAddressOutput) {
    this.id = output.id.value;
    this.name = output.name;
    this.postalCode = output.postalCode.value;
    this.street = output.street;
    this.streetNumber = output.streetNumber;
    this.complement = output.complement;
    this.neighborhood = output.neighborhood;
    this.cityId = output.cityId.value;
    this.isDefault = output.isDefault;
  }
}
