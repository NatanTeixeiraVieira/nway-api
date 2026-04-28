import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsObject, IsString, MaxLength } from 'class-validator';

export class CreatePageDto {
  @ApiProperty({ description: 'Page title' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  @ApiProperty({ description: 'Page menu label. Visible in header links' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  menuLabel: string;

  // @ApiProperty({ description: 'Page menu label. Visible in header links' })
  // @IsString()
  // @IsOptional()
  // @MaxLength(50)
  // templateCode: string | null;

  @IsObject()
  content: Record<string, unknown>;
}
