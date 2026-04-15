export type FindAllFunctionalities = {
  id: string;
  name: string;
  description: string;
};

export interface FunctionalityQuery {
  findAllFunctionalities(): Promise<[FindAllFunctionalities[], number]>;
}
