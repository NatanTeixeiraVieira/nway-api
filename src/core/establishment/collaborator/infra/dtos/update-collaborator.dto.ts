import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';

export class UpdateCollaboratorDto {
  @ApiProperty({ description: 'Collaborator name' })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  name: string;

  @ApiProperty({ description: 'Collaborator email' })
  @IsString()
  @IsEmail()
  @IsNotEmpty()
  @MaxLength(255)
  email: string;

  @ApiProperty({
    description:
      'Collaborator password. If provided, it will be updated; otherwise, it will remain the same',
  })
  @IsString()
  @IsOptional()
  @MinLength(8)
  password: string;

  @ApiProperty({ description: 'Collaborator will be created active' })
  @IsBoolean()
  @IsNotEmpty()
  active: boolean;

  @ApiProperty({ description: 'Collaborator role ID' })
  @IsUUID()
  @IsNotEmpty()
  roleId: string;
}
