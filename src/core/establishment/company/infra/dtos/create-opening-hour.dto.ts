import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUUID, Matches } from 'class-validator';

// Wall-clock times, not instants. They used to arrive as an ISO date that the
// browser had already shifted to UTC and that @DateToTime() shifted back using
// the *server's* timezone - so the stored time was only correct while browser
// and server happened to share a timezone, and an unparseable date fell
// through as-is into a `TIME NOT NULL` column.
const TIME_OF_DAY = /^([01]\d|2[0-3]):[0-5]\d$/;

export class CreateOpeningHourDto {
  @ApiProperty({
    description: 'Opening time as wall-clock HH:mm',
    example: '09:00',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(TIME_OF_DAY)
  startDate: string;

  @ApiProperty({
    description: 'Closing time as wall-clock HH:mm',
    example: '18:00',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(TIME_OF_DAY)
  endDate: string;

  @ApiProperty({ description: 'Opening hour weekday ID' })
  @IsUUID()
  @IsNotEmpty()
  weekdayId: string;
}
