import { Schema } from '@/shared/infra/database/typeorm/schemas/schema';
import { Entity } from 'typeorm';

@Entity({ name: 'collaborators' })
export class CollaboratorRefSchema<Ref = new () => any> extends Schema<Ref> {}
