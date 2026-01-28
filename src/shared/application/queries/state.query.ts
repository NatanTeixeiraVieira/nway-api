import { State } from '@/shared/domain/entities/state.entity';

export type FindAllStates = {
  id: string;
  name: string;
  uf: string;
};

export interface StateQuery {
  findByName(name: string): Promise<State | null>;
  findAll(): Promise<[FindAllStates[], number]>;
}
