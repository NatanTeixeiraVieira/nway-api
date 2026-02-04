import {
  Collaborator,
  CollaboratorAudit,
  CollaboratorProps,
} from '@/core/establishment/collaborator/domain/entities/collaborator.aggregate';
import { OutputMapper } from '@/shared/application/outputs/output-mapper';
import { EntityProps } from '@/shared/domain/entities/entity';

export type CollaboratorOutput = CollaboratorProps &
  EntityProps<CollaboratorAudit>;

export class CollaboratorOutputMapper extends OutputMapper<
  Collaborator,
  CollaboratorOutput
> {}
