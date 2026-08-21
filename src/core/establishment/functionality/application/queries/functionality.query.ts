export type FindAllFunctionalities = {
  id: string;
  name: string;
  description: string;
};

export interface FunctionalityQuery {
  findAllFunctionalities(): Promise<[FindAllFunctionalities[], number]>;
  /** How many of the given ids actually exist. */
  countExistingIds(ids: string[]): Promise<number>;
}
