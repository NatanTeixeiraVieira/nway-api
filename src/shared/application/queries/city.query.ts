import { City } from '@/shared/domain/entities/city.entity';
import { Id } from '@/shared/domain/vos/id.vo';

export type FindAllCitiesByState = {
  id: string;
  name: string;
};

export interface CityQuery {
  findById(id: Id): Promise<City | null>;
  findByNameAndUf(name: string, uf: string): Promise<City | null>;
  findAllByStateId(stateId: string): Promise<[FindAllCitiesByState[], number]>;
}
