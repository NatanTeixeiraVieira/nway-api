import { AtLeastOneOf } from '@/shared/infra/dtos/at-least-one.validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  ValidateNested,
} from 'class-validator';

class CartItemAnswerDto {
  @ApiProperty({ description: 'Custom field ID being answered' })
  // The "one of text or option" rule lived only in the domain validator
  // and a database CHECK; the request reached both with neither set.
  @AtLeastOneOf(['answerText', 'answerOptionId'])
  @IsUUID()
  customFieldId: string;

  @ApiPropertyOptional({ description: 'Answer text (for text-type fields)' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  answerText?: string;

  @ApiPropertyOptional({
    description: 'Selected option ID (for radio-type fields)',
  })
  @IsOptional()
  @IsUUID()
  answerOptionId?: string;
}

export class SetCartItemAnswersDto {
  @ApiProperty({
    description: 'Complete set of answers for this cart item',
    type: [CartItemAnswerDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CartItemAnswerDto)
  answers: CartItemAnswerDto[];
}
