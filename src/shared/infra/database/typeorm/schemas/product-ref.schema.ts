import { Schema } from '@/shared/infra/database/typeorm/schemas/schema';
import { Entity } from 'typeorm';

@Entity({ name: 'products' })
export class ProductRefSchema<Ref = new () => any> extends Schema<Ref> {}
