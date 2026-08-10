import { CustomerOutput } from '@/core/customer/profile/application/outputs/customer.output';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CustomerProfilePresenter {
  @ApiProperty({ description: 'Customer ID' })
  readonly id: string;

  @ApiProperty({ description: 'Customer name' })
  readonly name: string;

  @ApiProperty({ description: 'Customer email' })
  readonly email: string;

  @ApiPropertyOptional({ description: 'Customer CPF', nullable: true })
  readonly cpf: string | null;

  @ApiPropertyOptional({ description: 'Customer phone number', nullable: true })
  readonly phoneNumber: string | null;

  constructor(output: CustomerOutput) {
    this.id = output.id.value;
    this.name = output.name;
    this.email = output.email.value;
    this.cpf = output.cpf?.value ?? null;
    this.phoneNumber = output.phoneNumber?.value ?? null;
  }
}
