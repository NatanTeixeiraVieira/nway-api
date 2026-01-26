import { Schema } from '@/shared/infra/database/typeorm/schemas/schema';
import { Column, Entity } from 'typeorm';

@Entity('plans')
export class PlanSchema extends Schema<PlanSchema> {
  @Column({ name: 'name', type: 'varchar', length: 20, nullable: false })
  name: string;

  @Column({
    name: 'description',
    type: 'varchar',
    length: 255,
    nullable: false,
  })
  description: string;

  @Column({
    name: 'price',
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: false,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => Number.parseFloat(value),
    },
  })
  price: number;

  // @Column({
  //   name: 'external_id',
  //   type: 'varchar',
  //   length: 255,
  //   nullable: false,
  //   unique: true,
  // })
  // externalId: string;
}
