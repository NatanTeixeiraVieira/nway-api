import { Entity } from '@/shared/domain/entities/entity';
import { Id } from '@/shared/domain/vos/id.vo';

export type CityProps = {
  name: string;
  stateId: Id;
};

export class City extends Entity<CityProps, null> {}
