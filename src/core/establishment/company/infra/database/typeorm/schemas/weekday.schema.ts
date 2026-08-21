import { OpeningHourSchema } from '@/core/establishment/company/infra/database/typeorm/schemas/opening-hour.schema';
import { Schema } from '@/shared/infra/database/typeorm/schemas/schema';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  UpdateDateColumn,
} from 'typeorm';

@Entity('weekdays')
export class WeekdaySchema extends Schema<WeekdaySchema> {
  @Column({
    name: 'name',
    type: 'varchar',
    length: 13,
    nullable: false,
  })
  name: string;

  @Column({
    name: 'short_name',
    type: 'varchar',
    length: 3,
    nullable: false,
  })
  shortName: string;

  @Column({
    name: 'sort_order',
    type: 'smallint',
    nullable: false,
  })
  sortOrder: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @OneToMany(() => OpeningHourSchema, (openingHours) => openingHours.weekday)
  openingHours: OpeningHourSchema[];
}
