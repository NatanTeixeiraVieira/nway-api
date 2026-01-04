import { Schema } from '@/shared/infra/database/typeorm/schemas/schema';
import { StateSchema } from '@/shared/infra/database/typeorm/schemas/state.schema';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

@Entity('cities')
@Index('idx_cities__state_id', ['state'])
export class CitySchema extends Schema<CitySchema> {
  @Column({
    name: 'name',
    type: 'varchar',
    length: 40,
    nullable: false,
  })
  name: string;

  @JoinColumn({ name: 'state_id' })
  @ManyToOne(() => StateSchema, (state) => state.cities, { nullable: false })
  state: StateSchema;
}
