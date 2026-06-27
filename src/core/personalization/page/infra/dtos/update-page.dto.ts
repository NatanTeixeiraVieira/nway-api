import { IsObject } from 'class-validator';

export class UpdatePageDto {
  @IsObject()
  content: Record<string, unknown>;
}
