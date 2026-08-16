import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class RemoveEstablishmentSuspensionDto {
  @ApiProperty({ description: 'Explanation for removing the suspension' })
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  reason: string;
}
