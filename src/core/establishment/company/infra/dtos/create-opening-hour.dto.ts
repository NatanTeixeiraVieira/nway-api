import { DateToTime } from '@/shared/infra/decorators/common/date-to-time.decorator';
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class CreateOpeningHourDto {
  @ApiProperty({ description: 'Opening hour start date' })
  @IsString()
  @IsNotEmpty()
  @DateToTime()
  startDate: string;

  @ApiProperty({ description: 'Opening hour end date' })
  @IsString()
  @IsNotEmpty()
  @DateToTime()
  endDate: string;

  @ApiProperty({ description: 'Opening hour weekday ID' })
  @IsUUID()
  @IsNotEmpty()
  weekdayId: string;
}
