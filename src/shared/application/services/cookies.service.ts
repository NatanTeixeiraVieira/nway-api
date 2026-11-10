export type CookiesOptions = {
  maxAge: number;
  httpOnly: boolean;
  secure: boolean;
  sameSite: boolean | 'lax' | 'none' | 'strict' | undefined;
  path?: string;
  domain?: string;
};

export interface CookiesService {
  setCookie(name: string, value: string, options: CookiesOptions): void;
  clearCookie(
    name: string,
    options?: Pick<CookiesOptions, 'path' | 'domain'>,
  ): void;
}
