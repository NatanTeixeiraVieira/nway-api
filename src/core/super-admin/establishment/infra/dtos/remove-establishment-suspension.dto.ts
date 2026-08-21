import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength, MaxLength } from 'class-validator';

export class RemoveEstablishmentSuspensionDto {
  @ApiProperty({ description: 'Explanation for removing the suspension' })
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  // The column is `text`, but an unbounded moderation note is still a
  // write amplifier; the form caps at the same number.
  @MaxLength(1000)
  reason: string;
}
