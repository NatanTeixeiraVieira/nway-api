import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  Min,
  MaxLength,
  MinLength,
} from 'class-validator';

export class SuspendEstablishmentDto {
  @ApiProperty({ description: 'Suspension duration, in days (1-30)' })
  @IsInt()
  @Min(1)
  @Max(30)
  durationInDays: number;

  @ApiProperty({ description: 'Reason for the suspension' })
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  // The column is `text`, but an unbounded moderation note is still a
  // write amplifier; the form caps at the same number.
  @MaxLength(1000)
  reason: string;
}
