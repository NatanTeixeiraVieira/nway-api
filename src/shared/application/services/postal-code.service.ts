import { Ufs } from '@/shared/application/mappers/state.mapper';

export type PostalCodeServiceResponse = {
  postalCode: string;
  uf: Ufs;
  state: string;
  city: string;
  neighborhood: string;
  street: string;
  location: {
    coordinates: {
      longitude: string;
      latitude: string;
    };
  };
};

export interface PostalCodeService {
  findInfosByPostalCode(
    postalCode: string,
  ): Promise<PostalCodeServiceResponse | null>;
}
