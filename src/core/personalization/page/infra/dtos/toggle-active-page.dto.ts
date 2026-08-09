import { IsBoolean } from 'class-validator';

export class ToggleActivePageDto {
  @IsBoolean()
  isActive: boolean;
}
