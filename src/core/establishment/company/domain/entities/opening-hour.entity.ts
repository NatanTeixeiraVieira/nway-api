import {
  RemoveOpeningHourCommand,
  UpdateOpeningHourCommand,
} from '@/core/establishment/company/domain/entities/establishment.aggregate';
import {
  Weekday,
  WeekdaysMapper,
} from '@/core/establishment/company/domain/vos/weekday.vo';
import { Entity } from '@/shared/domain/entities/entity';
import { Id } from '@/shared/domain/vos/id.vo';

export type OpeningHourAudit = {
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
  createdBy: Id;
  updatedBy: Id;
  deletedBy: Id | null;
};

export type OpeningHourProps = {
  startDate: string;
  endDate: string;
  weekday: Weekday;
};

export interface OpeningHour extends OpeningHourProps {}

export class OpeningHour extends Entity<OpeningHourProps, OpeningHourAudit> {
  update(props: UpdateOpeningHourCommand): void {
    this.props.endDate = props.endDate;
    this.props.startDate = props.startDate;
    this.props.weekday = new Weekday(WeekdaysMapper[props.weekdayId]);
  }

  delete(props: RemoveOpeningHourCommand): void {
    this.props.audit!.deletedAt = new Date();
    this.props.audit!.deletedBy = props.removedBy;
  }
}
