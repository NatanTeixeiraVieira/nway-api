export type FindInfosByCnpjResponse = {
  legalName: string;
};

export interface CnpjService {
  findInfosByCnpj(cnpj: string): Promise<FindInfosByCnpjResponse | null>;
}
