import { AxiosError } from 'axios';
import { of, throwError } from 'rxjs';
import { HttpNestjsAxiosService } from '../../http-nestjs-axios.service';

describe('HttpNestjsAxiosService unit tests', () => {
  let sut: HttpNestjsAxiosService;
  let httpService: any;
  let axiosInstance: any;

  const mockResponse = {
    data: { foo: 'bar' },
    status: 200,
    statusText: 'OK',
    headers: { 'content-type': 'application/json' },
    config: { url: 'https://api.test.com/data', method: 'get' },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'log').mockImplementation();

    axiosInstance = {
      interceptors: {
        request: {
          use: jest.fn((success, error) => {
            axiosInstance.requestInterceptor = { success, error };
          }),
        },
        response: {
          use: jest.fn((success, error) => {
            axiosInstance.responseInterceptor = { success, error };
          }),
        },
      },
    };

    httpService = {
      get: jest.fn().mockReturnValue(of(mockResponse)),
      post: jest.fn().mockReturnValue(of(mockResponse)),
      put: jest.fn().mockReturnValue(of(mockResponse)),
      patch: jest.fn().mockReturnValue(of(mockResponse)),
      delete: jest.fn().mockReturnValue(of(mockResponse)),
      axiosRef: axiosInstance,
    };

    sut = new HttpNestjsAxiosService(httpService);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('initialization', () => {
    it('should setup request and response interceptors', () => {
      expect(axiosInstance.interceptors.request.use).toHaveBeenCalledTimes(1);
      expect(axiosInstance.interceptors.response.use).toHaveBeenCalledTimes(1);
    });
  });

  describe('get method', () => {
    it('should call httpService.get with url and config', async () => {
      const url = 'https://api.test.com/data';
      const config = { headers: { Authorization: 'Bearer token' } };

      const result = await sut.get(url, config);

      expect(httpService.get).toHaveBeenCalledTimes(1);
      expect(httpService.get).toHaveBeenCalledWith(url, config);
      expect(result).toStrictEqual({
        data: mockResponse.data,
        status: mockResponse.status,
        statusText: mockResponse.statusText,
        headers: mockResponse.headers,
      });
    });

    it('should call httpService.get with url only', async () => {
      const url = 'https://api.test.com/data';

      await sut.get(url);

      expect(httpService.get).toHaveBeenCalledTimes(1);
      expect(httpService.get).toHaveBeenCalledWith(url, undefined);
    });

    it('should propagate errors from httpService.get', async () => {
      const url = 'https://api.test.com/data';
      const error = new AxiosError('Request failed');
      httpService.get.mockReturnValue(throwError(() => error));

      await expect(sut.get(url)).rejects.toThrow(error);
    });
  });

  describe('post method', () => {
    it('should call httpService.post with url, data and config', async () => {
      const url = 'https://api.test.com/data';
      const data = { name: 'test' };
      const config = { headers: { 'Content-Type': 'application/json' } };

      const result = await sut.post(url, data, config);

      expect(httpService.post).toHaveBeenCalledTimes(1);
      expect(httpService.post).toHaveBeenCalledWith(url, data, config);
      expect(result).toStrictEqual({
        data: mockResponse.data,
        status: mockResponse.status,
        statusText: mockResponse.statusText,
        headers: mockResponse.headers,
      });
    });

    it('should call httpService.post with url and data only', async () => {
      const url = 'https://api.test.com/data';
      const data = { name: 'test' };

      await sut.post(url, data);

      expect(httpService.post).toHaveBeenCalledTimes(1);
      expect(httpService.post).toHaveBeenCalledWith(url, data, undefined);
    });

    it('should propagate errors from httpService.post', async () => {
      const url = 'https://api.test.com/data';
      const error = new AxiosError('Request failed');
      httpService.post.mockReturnValue(throwError(() => error));

      await expect(sut.post(url, { name: 'test' })).rejects.toThrow(error);
    });
  });

  describe('put method', () => {
    it('should call httpService.put with url, data and config', async () => {
      const url = 'https://api.test.com/data/1';
      const data = { name: 'updated' };
      const config = { headers: { 'Content-Type': 'application/json' } };

      const result = await sut.put(url, data, config);

      expect(httpService.put).toHaveBeenCalledTimes(1);
      expect(httpService.put).toHaveBeenCalledWith(url, data, config);
      expect(result).toStrictEqual({
        data: mockResponse.data,
        status: mockResponse.status,
        statusText: mockResponse.statusText,
        headers: mockResponse.headers,
      });
    });

    it('should call httpService.put with url and data only', async () => {
      const url = 'https://api.test.com/data/1';
      const data = { name: 'updated' };

      await sut.put(url, data);

      expect(httpService.put).toHaveBeenCalledTimes(1);
      expect(httpService.put).toHaveBeenCalledWith(url, data, undefined);
    });

    it('should propagate errors from httpService.put', async () => {
      const url = 'https://api.test.com/data/1';
      const error = new AxiosError('Request failed');
      httpService.put.mockReturnValue(throwError(() => error));

      await expect(sut.put(url, { name: 'updated' })).rejects.toThrow(error);
    });
  });

  describe('patch method', () => {
    it('should call httpService.patch with url, data and config', async () => {
      const url = 'https://api.test.com/data/1';
      const data = { name: 'patched' };
      const config = { headers: { 'Content-Type': 'application/json' } };

      const result = await sut.patch(url, data, config);

      expect(httpService.patch).toHaveBeenCalledTimes(1);
      expect(httpService.patch).toHaveBeenCalledWith(url, data, config);
      expect(result).toStrictEqual({
        data: mockResponse.data,
        status: mockResponse.status,
        statusText: mockResponse.statusText,
        headers: mockResponse.headers,
      });
    });

    it('should call httpService.patch with url and data only', async () => {
      const url = 'https://api.test.com/data/1';
      const data = { name: 'patched' };

      await sut.patch(url, data);

      expect(httpService.patch).toHaveBeenCalledTimes(1);
      expect(httpService.patch).toHaveBeenCalledWith(url, data, undefined);
    });

    it('should propagate errors from httpService.patch', async () => {
      const url = 'https://api.test.com/data/1';
      const error = new AxiosError('Request failed');
      httpService.patch.mockReturnValue(throwError(() => error));

      await expect(sut.patch(url, { name: 'patched' })).rejects.toThrow(error);
    });
  });

  describe('delete method', () => {
    it('should call httpService.delete with url and config', async () => {
      const url = 'https://api.test.com/data/1';
      const config = { headers: { Authorization: 'Bearer token' } };

      const result = await sut.delete(url, config);

      expect(httpService.delete).toHaveBeenCalledTimes(1);
      expect(httpService.delete).toHaveBeenCalledWith(url, config);
      expect(result).toStrictEqual({
        data: mockResponse.data,
        status: mockResponse.status,
        statusText: mockResponse.statusText,
        headers: mockResponse.headers,
      });
    });

    it('should call httpService.delete with url only', async () => {
      const url = 'https://api.test.com/data/1';

      await sut.delete(url);

      expect(httpService.delete).toHaveBeenCalledTimes(1);
      expect(httpService.delete).toHaveBeenCalledWith(url, undefined);
    });

    it('should propagate errors from httpService.delete', async () => {
      const url = 'https://api.test.com/data/1';
      const error = new AxiosError('Request failed');
      httpService.delete.mockReturnValue(throwError(() => error));

      await expect(sut.delete(url)).rejects.toThrow(error);
    });
  });

  describe('response transformation', () => {
    it('should correctly transform response data', async () => {
      const url = 'https://api.test.com/data';
      const customResponse = {
        data: { id: 1, name: 'test' },
        status: 201,
        statusText: 'Created',
        headers: { 'x-custom-header': 'value' },
        config: { url, method: 'post' },
      };
      httpService.get.mockReturnValue(of(customResponse));

      const result = await sut.get(url);

      expect(result.data).toStrictEqual(customResponse.data);
      expect(result.status).toBe(201);
      expect(result.statusText).toBe('Created');
      expect(result.headers).toStrictEqual(customResponse.headers);
    });

    it('should handle different response types', async () => {
      const url = 'https://api.test.com/data';
      const arrayResponse = {
        data: [{ id: 1 }, { id: 2 }],
        status: 200,
        statusText: 'OK',
        headers: {},
        config: { url, method: 'get' },
      };
      httpService.get.mockReturnValue(of(arrayResponse));

      const result = await sut.get(url);

      expect(Array.isArray(result.data)).toBe(true);
      expect(result.data).toHaveLength(2);
    });
  });
});
