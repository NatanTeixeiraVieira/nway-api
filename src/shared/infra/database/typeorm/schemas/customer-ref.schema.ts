import { Schema } from '@/shared/infra/database/typeorm/schemas/schema';
import { Entity } from 'typeorm';

@Entity({ name: 'customers' })
export class CustomerRefSchema<Ref = new () => any> extends Schema<Ref> {}
