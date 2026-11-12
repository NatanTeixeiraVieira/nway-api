import { EnvConfigService } from '@/shared/application/env-config/env-config.service';
import { ErrorCodeApp } from '@/shared/application/errors/code/error-code-app';
import { ServiceUnavailableError } from '@/shared/application/errors/service-unavailable-error';
import { StateMapper, Ufs } from '@/shared/application/mappers/state.mapper';
import { HttpService } from '@/shared/application/services/http.service';
import {
  PostalCodeService,
  PostalCodeServiceResponse,
} from '@/shared/application/services/postal-code.service';
import { Logger } from '@nestjs/common';
import { isAxiosError } from 'axios';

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
  private readonly logger = new Logger(PostalCodeAwesomeApiService.name);

  constructor(
    private readonly httpService: HttpService,
    private readonly envCofigService: EnvConfigService,
  ) {}

  async findInfosByPostalCode(
    postalCode: string,
  ): Promise<PostalCodeServiceResponse | null> {
    const apiUrl = this.envCofigService.getPostalCodeApiBaseUrl();
    const apiKey = this.envCofigService.getPostalCodeApiKey();

    let data: PostalCodeResponse;

    try {
      const response = await this.httpService.get<PostalCodeResponse>(
        `${apiUrl}/${postalCode}`,
        {
          headers: apiKey ? { 'x-api-key': apiKey } : undefined,
        },
      );
      data = response.data;
    } catch (error) {
      // AwesomeAPI answers 400/404 for a malformed or unknown postal code;
      // anything else (timeout, no response, 429, 5xx) means the lookup itself
      // failed, which must not be reported to the user as an invalid CEP.
      const axiosFailure = isAxiosError(error) ? error : null;
      const status = axiosFailure?.response?.status;

      if (status === 400 || status === 404) return null;

      this.logger.error(
        `Postal code lookup failed: ${status ?? axiosFailure?.code ?? 'unknown error'}`,
      );

      throw new ServiceUnavailableError(
        ErrorCodeApp.POSTAL_CODE_SERVICE_UNAVAILABLE,
      );
    }

    const { cep, state: uf, district, lat, address, lng, city } = data;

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
  }
}
