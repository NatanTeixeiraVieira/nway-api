import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { StateMapper, Ufs } from '@/shared/application/mappers/state.mapper';
import { HttpService } from '@/shared/application/services/http.service';
import {
  PostalCodeService,
  PostalCodeServiceResponse,
} from '@/shared/application/services/postal-code.service';

type PostalCodeResponse = {
  cep: string;
  address_type: string;
  address_name: string;
  address: string;
  state: Ufs;
  district: string;
  lat: string;
  lng: string;
  city: string;
  city_ibge: string;
  ddd: string;
};

export class PostalCodeAwesomeApiService implements PostalCodeService {
  constructor(
    private readonly httpService: HttpService,
    private readonly envCofigService: EnvConfigService,
  ) {}

  async findInfosByPostalCode(
    postalCode: string,
  ): Promise<PostalCodeServiceResponse | null> {
    const apiUrl = this.envCofigService.getPostalCodeApiBaseUrl();
    try {
      const response = await this.httpService.get<PostalCodeResponse>(
        `${apiUrl}/${postalCode}`,
      );

      const {
        cep,
        state: uf,
        district,
        lat,
        address,
        lng,
        city,
      } = response.data;

      if (!cep) return null;

      const state = StateMapper.ufToStateName(uf);
      return {
        city,
        uf,
        postalCode: cep,
        state,
        neighborhood: district,
        street: address,
        location: {
          coordinates: {
            latitude: lat,
            longitude: lng,
          },
        },
      };
    } catch (error) {
      return null;
    }
  }
}
