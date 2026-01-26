import {
  HttpResponse,
  HttpService,
  HttpServiceConfig,
} from '@/shared/application/services/http.service';

import { HttpService as NestHttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { AxiosError, AxiosResponse } from 'axios';
import { catchError, firstValueFrom, map } from 'rxjs';

@Injectable()
export class HttpNestjsAxiosService implements HttpService {
  // TODO Add custom logger service

  constructor(private readonly httpService: NestHttpService) {
    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    const axiosInstance = this.httpService.axiosRef;

    axiosInstance.interceptors.request.use(
      (config) => {
        console.log(`Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        console.log('Request error:', error);
        return Promise.reject(error);
      },
    );

    axiosInstance.interceptors.response.use(
      (response) => {
        console.log(`Response: ${response.status} ${response.config.url}`);
        return response;
      },
      (error: AxiosError) => {
        this.handleError(error);
        return Promise.reject(error);
      },
    );
  }

  private handleError(error: AxiosError): void {
    if (error.response) {
      console.log(
        `HTTP Error: ${error.response.status} - ${error.config?.url}`,
        error.response.data,
      );
    } else if (error.request) {
      console.log('No response received:', error.message);
    } else {
      console.log('Request setup error:', error.message);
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
