import { Schema } from '@/shared/infra/database/typeorm/schemas/schema';
import { Column, Entity } from 'typeorm';

@Entity('fonts')
export class FontSchema extends Schema<FontSchema> {
  @Column({
    name: 'name',
    type: 'varchar',
    length: 50,
    nullable: false,
  })
  name: string;
}
