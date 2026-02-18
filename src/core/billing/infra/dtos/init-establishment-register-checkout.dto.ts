import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsUUID } from 'class-validator';

export class InitEstablishmentRegisterCheckoutDto {
  @ApiProperty({ description: 'Establishment ID that is registering' })
  @IsUUID()
  @IsNotEmpty()
  establishmentId: string;
}
