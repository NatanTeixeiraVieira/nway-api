import { City } from '@/shared/domain/entities/city.entity';

export type FindAllCitiesByState = {
  id: string;
  name: string;
};

export interface CityQuery {
  findByName(name: string): Promise<City | null>;
  findAllByStateId(stateId: string): Promise<[FindAllCitiesByState[], number]>;
}
