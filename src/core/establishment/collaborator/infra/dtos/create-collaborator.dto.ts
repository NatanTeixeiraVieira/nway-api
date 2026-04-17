import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateCollaboratorDto {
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

  @ApiProperty({ description: 'Collaborator password' })
  @IsString()
  @IsNotEmpty()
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
