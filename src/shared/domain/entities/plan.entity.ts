import { Entity } from '@/shared/domain/entities/entity';

export type PlanProps = {
  name: string;
  price: number;
  // externalId: string;
};

export class Plan extends Entity<PlanProps, null> {}
