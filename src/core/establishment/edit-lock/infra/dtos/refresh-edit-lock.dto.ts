import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class RefreshEditLockDto {
  @ApiProperty({
    description:
      'Whether the user interacted with the page since the last heartbeat; only active heartbeats extend the idle timeout',
    example: true,
  })
  @IsBoolean()
  readonly active: boolean;
}
