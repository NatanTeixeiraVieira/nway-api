import { CustomerAddressListItem } from '@/core/customer/customer-addresses/application/queries/customer-address.query';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class CustomerAddressCityPresenter {
  @ApiProperty({ description: 'City ID' })
  readonly id: string;

  @ApiProperty({ description: 'City name' })
  readonly name: string;

  @ApiProperty({ description: 'State UF (2 letters)' })
  readonly stateUf: string;

  constructor(city: CustomerAddressListItem['city']) {
    this.id = city.id;
    this.name = city.name;
    this.stateUf = city.stateUf;
  }
}

export class CustomerAddressListItemPresenter {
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

  @ApiProperty({ description: 'Whether this is the default address' })
  readonly isDefault: boolean;

  @ApiProperty({ type: CustomerAddressCityPresenter })
  readonly city: CustomerAddressCityPresenter;

  constructor(item: CustomerAddressListItem) {
    this.id = item.id;
    this.name = item.name;
    this.postalCode = item.postalCode;
    this.street = item.street;
    this.streetNumber = item.streetNumber;
    this.complement = item.complement;
    this.neighborhood = item.neighborhood;
    this.isDefault = item.isDefault;
    this.city = new CustomerAddressCityPresenter(item.city);
  }
}

export class FindCustomerAddressesPresenter {
  @ApiProperty({ type: [CustomerAddressListItemPresenter] })
  readonly items: CustomerAddressListItemPresenter[];

  constructor(items: CustomerAddressListItem[]) {
    this.items = items.map(
      (item) => new CustomerAddressListItemPresenter(item),
    );
  }
}
