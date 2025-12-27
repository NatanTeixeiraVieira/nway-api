export type FindInfosByCnpjResponse = {
  corporateReason: string;
};

export interface CnpjService {
  findInfosByCnpj(cnpj: string): Promise<FindInfosByCnpjResponse | null>;
}
