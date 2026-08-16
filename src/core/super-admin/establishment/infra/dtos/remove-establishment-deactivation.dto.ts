import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class RemoveEstablishmentDeactivationDto {
  @ApiProperty({
    description:
      'Explanation for starting the reactivation process (this does not reactivate the account immediately — see RF031)',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  reason: string;
}
