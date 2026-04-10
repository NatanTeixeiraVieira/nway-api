import { Entity } from '@/shared/domain/entities/entity';

type FunctionalityAudit = {
  createdAt: Date;
  updatedAt: Date;
};

export type FunctionalityProps = {
  code: string;
  name: string;
  description: string;
};

export interface Functionality extends FunctionalityProps {}

export class Functionality extends Entity<
  FunctionalityProps,
  FunctionalityAudit
> {}
