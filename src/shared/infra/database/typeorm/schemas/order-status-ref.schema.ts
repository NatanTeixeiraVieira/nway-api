import { Schema } from '@/shared/infra/database/typeorm/schemas/schema';
import { Entity } from 'typeorm';

@Entity({ name: 'order_statuses' })
export class OrderStatusRefSchema<Ref = new () => any> extends Schema<Ref> {}
