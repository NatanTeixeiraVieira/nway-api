import { CustomerOutput } from '@/core/customer/profile/application/outputs/customer.output';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCustomerPresenter {
  @ApiProperty({ description: 'Created customer ID' })
  readonly id: string;

  constructor(output: CustomerOutput) {
    this.id = output.id.value;
  }
}
