import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateStatusDto {
  @ApiProperty({ description: 'Status name', minLength: 3, maxLength: 100 })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  // The column is varchar(100); 150 here meant a 101-character name passed
  // every validation layer and then failed on insert.
  @MaxLength(100)
  name: string;

  @ApiProperty({
    description: 'Status description',
    minLength: 3,
    maxLength: 1000,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(1000)
  description: string;

  @ApiProperty({
    description: 'Status color in hexadecimal, as #RGB or #RRGGBB',
    example: '#22C55E',
  })
  @IsString()
  @IsNotEmpty()
  // Was @Length(6), which class-validator reads as a *minimum* of 6 with no
  // upper bound - it accepted "orange" and rejected nothing long. The Color
  // value object is the real rule, so state it here too.
  @Matches(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/)
  color: string;

  @ApiProperty({ description: 'Should allow order cancelation in this status' })
  @IsBoolean()
  @IsNotEmpty()
  allowCancellation: boolean;
}
