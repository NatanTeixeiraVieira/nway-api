import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class UpdateSettingsDto {
  @ApiProperty({ description: 'Establishment name' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name: string;

  @ApiProperty({ description: 'Establishment description' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  description: string | null;

  @ApiProperty({ description: 'Establishment slug' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  slug: string;
}
