import { CitySchema } from '@/shared/infra/database/typeorm/schemas/city.schema';
import { Schema } from '@/shared/infra/database/typeorm/schemas/schema';
import { Column, Entity, OneToMany } from 'typeorm';

@Entity('states')
export class StateSchema extends Schema<StateSchema> {
  @Column({
    name: 'name',
    type: 'varchar',
    length: 20,
    nullable: false,
    unique: true,
  })
  name: string;

  @OneToMany(() => CitySchema, (city) => city.state)
  cities: CitySchema[];

  @Column({
    name: 'uf',
    type: 'varchar',
    length: 2,
    nullable: false,
    unique: true,
  })
  uf: string;
}
