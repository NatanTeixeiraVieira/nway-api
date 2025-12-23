import { Entity } from '@/shared/domain/entities/entity';

export type StateProps = {
  name: string;
  uf: string;
};

export class State extends Entity<StateProps, null> {}
