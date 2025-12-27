import { State } from '@/shared/domain/entities/state.entity';

export interface StateQuery {
  findByName(name: string): Promise<State | null>;
}
