import { Schema } from '@/shared/infra/database/typeorm/schemas/schema';
import { Entity } from 'typeorm';

@Entity({ name: 'collaborators' })
export class CollaboratorRefSchema extends Schema<CollaboratorRefSchema> {}
