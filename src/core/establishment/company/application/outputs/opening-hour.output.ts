import {
  OpeningHour,
  OpeningHourAudit,
  OpeningHourProps,
} from '@/core/establishment/company/domain/entities/opening-hour.entity';
import { OutputMapper } from '@/shared/application/outputs/output-mapper';
import { EntityProps } from '@/shared/domain/entities/entity';

export type OpeningHourOutput = OpeningHourProps &
  EntityProps<OpeningHourAudit>;

export class OpeningHourOutputMapper extends OutputMapper<
  OpeningHour,
  OpeningHourOutput
> {}
