import { City } from '@/shared/domain/entities/city.entity';

export interface CityQuery {
  findByName(name: string): Promise<City | null>;
}
