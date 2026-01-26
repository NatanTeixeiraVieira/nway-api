export type HttpServiceConfig = {
  headers?: Record<string, string>;
  params?: Record<string, any>;
  timeout?: number;
  responseType?: 'json' | 'text' | 'blob' | 'arraybuffer';
};

export type HttpResponse<Res = unknown> = {
  data: Res;
  status: number;
  statusText: string;
  headers: Record<string, string>;
};

export interface HttpService {
  get<Res = unknown>(
    url: string,
    config?: HttpServiceConfig,
  ): Promise<HttpResponse<Res>>;

  post<Res = unknown, Req = unknown>(
    url: string,
    data?: Req,
    config?: HttpServiceConfig,
  ): Promise<HttpResponse<Res>>;

  put<Res = unknown, Req = unknown>(
    url: string,
    data?: Req,
    config?: HttpServiceConfig,
  ): Promise<HttpResponse<Res>>;

  patch<Res = unknown, Req = unknown>(
    url: string,
    data?: Req,
    config?: HttpServiceConfig,
  ): Promise<HttpResponse<Res>>;

  delete<Res = unknown>(
    url: string,
    config?: HttpServiceConfig,
  ): Promise<HttpResponse<Res>>;
}
