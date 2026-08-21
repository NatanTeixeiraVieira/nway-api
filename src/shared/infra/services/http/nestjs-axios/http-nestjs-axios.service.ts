import {
  HttpResponse,
  HttpService,
  HttpServiceConfig,
} from '@/shared/application/services/http.service';

import { HttpService as NestHttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { AxiosError, AxiosResponse } from 'axios';
import { catchError, firstValueFrom, map } from 'rxjs';

@Injectable()
export class HttpNestjsAxiosService implements HttpService {
  private readonly logger = new Logger(HttpNestjsAxiosService.name);

  // TODO Add custom logger service

  constructor(private readonly httpService: NestHttpService) {
    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    const axiosInstance = this.httpService.axiosRef;

    axiosInstance.interceptors.request.use(
      (config) => {
        return config;
      },
      (error) => {
        return Promise.reject(error);
      },
    );

    axiosInstance.interceptors.response.use(
      (response) => {
        return response;
      },
      (error: AxiosError) => {
        this.handleError(error);
        return Promise.reject(error);
      },
    );
  }

  private handleError(error: AxiosError): void {
    // Status and URL only. This used to include `error.response.data`, which
    // on this client means Keycloak admin API replies and third-party
    // document/postal-code payloads - user data landing in the logs on every
    // failed outbound call. The caller still receives the full error; it just
    // does not get written out here.
    if (error.response) {
      this.logger.error(
        `HTTP ${error.response.status} from ${error.config?.url}`,
      );
    } else if (error.request) {
      this.logger.error(`No response from ${error.config?.url}`);
    } else {
      this.logger.error(`Request setup failed: ${error.message}`);
    }
  }

  private transformResponse<Res>(
    response: AxiosResponse<Res>,
  ): HttpResponse<Res> {
    return {
      data: response.data,
      status: response.status,
      statusText: response.statusText,
      headers: response.headers as Record<string, string>,
    };
  }

  async get<Res = unknown>(
    url: string,
    config?: HttpServiceConfig,
  ): Promise<HttpResponse<Res>> {
    const response = await firstValueFrom(
      this.httpService.get<Res>(url, config).pipe(
        map((res) => this.transformResponse(res)),
        catchError((error: AxiosError) => {
          throw error;
        }),
      ),
    );
    return response;
  }

  async post<Req = unknown, Res = unknown>(
    url: string,
    data?: Req,
    config?: HttpServiceConfig,
  ): Promise<HttpResponse<Res>> {
    const response = await firstValueFrom(
      this.httpService.post<Res>(url, data, config).pipe(
        map((res) => this.transformResponse(res)),
        catchError((error: AxiosError) => {
          throw error;
        }),
      ),
    );
    return response;
  }

  async put<Req = unknown, Res = unknown>(
    url: string,
    data?: Req,
    config?: HttpServiceConfig,
  ): Promise<HttpResponse<Res>> {
    const response = await firstValueFrom(
      this.httpService.put<Res>(url, data, config).pipe(
        map((res) => this.transformResponse(res)),
        catchError((error: AxiosError) => {
          throw error;
        }),
      ),
    );
    return response;
  }

  async patch<Req = unknown, Res = unknown>(
    url: string,
    data?: Req,
    config?: HttpServiceConfig,
  ): Promise<HttpResponse<Res>> {
    const response = await firstValueFrom(
      this.httpService.patch<Res>(url, data, config).pipe(
        map((res) => this.transformResponse(res)),
        catchError((error: AxiosError) => {
          throw error;
        }),
      ),
    );
    return response;
  }

  async delete<Res = unknown>(
    url: string,
    config?: HttpServiceConfig,
  ): Promise<HttpResponse<Res>> {
    const response = await firstValueFrom(
      this.httpService.delete<Res>(url, config).pipe(
        map((res) => this.transformResponse(res)),
        catchError((error: AxiosError) => {
          throw error;
        }),
      ),
    );
    return response;
  }
}
