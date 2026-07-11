import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNotEmpty,
  IsString,
  Length,
  MaxLength,
  MinLength,
} from 'class-validator';

export class UpdateStatusDto {
  @ApiProperty({ description: 'Status name' })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(150)
  name: string;

  @ApiProperty({ description: 'Status description' })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(1000)
  description: string;

  @ApiProperty({ description: 'Status color in hexadecimal' })
  @IsString()
  @IsNotEmpty()
  @Length(6)
  color: string;

  @ApiProperty({ description: 'Should allow order cancelation in this status' })
  @IsBoolean()
  @IsNotEmpty()
  allowCancellation: boolean;
}
