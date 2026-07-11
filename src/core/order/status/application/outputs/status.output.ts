import {
  Status,
  StatusAudit,
  StatusProps,
} from '@/core/order/status/domain/entities/status.aggregate';
import { OutputMapper } from '@/shared/application/outputs/output-mapper';
import { EntityProps } from '@/shared/domain/entities/entity';

export type StatusOutput = StatusProps & EntityProps<StatusAudit>;

export class StatusOutputMapper extends OutputMapper<Status, StatusOutput> {}
